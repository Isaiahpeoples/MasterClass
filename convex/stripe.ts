import { ConvexError, v } from "convex/values";
import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import stripe from "../src/lib/stripe";
import ratelimit from "../src/lib/ratelimit";
import { DEMO_USER_EMAIL } from "../src/lib/demo";

async function requireUser(ctx: { auth: { getUserIdentity: () => Promise<any> }; runQuery: any }) {
	const identity = await ctx.auth.getUserIdentity();

	if (!identity) {
		throw new ConvexError("Unauthorized");
	}

	const user = await ctx.runQuery(internal.users.getUserByClerkId, {
		clerkId: identity.subject,
	});

	if (!user) {
		throw new ConvexError("User not found");
	}

	return user;
}

async function enforceRateLimit(userId: string, prefix: string) {
	const { success } = await ratelimit.limit(`${prefix}:${userId}`);
	if (!success) {
		throw new Error("Rate limit exceeded.");
	}
}

function assertDemoCheckout(email: string) {
	if (email.toLowerCase() !== DEMO_USER_EMAIL.toLowerCase()) {
		throw new ConvexError("Demo checkout is only available for the demo account.");
	}

	if (!process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
		throw new ConvexError("Demo checkout is only available in Stripe test mode.");
	}
}

function toAbsoluteImageUrl(imageUrl: string, appUrl: string) {
	if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
		return imageUrl;
	}

	return `${appUrl}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
}

function resolveAppUrl(origin?: string) {
	const fallback = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
	if (!origin) return fallback;

	try {
		const url = new URL(origin);
		if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
			return url.origin;
		}

		if (new URL(fallback).origin === url.origin) {
			return url.origin;
		}
	} catch {
		return fallback;
	}

	return fallback;
}

async function getDemoPaymentMethodId(customerId: string) {
	const customer = await stripe.customers.retrieve(customerId);
	if (customer.deleted) {
		throw new ConvexError("Stripe customer not found");
	}

	const defaultPaymentMethod = customer.invoice_settings.default_payment_method;
	if (typeof defaultPaymentMethod === "string") {
		return defaultPaymentMethod;
	}
	if (defaultPaymentMethod?.id) {
		return defaultPaymentMethod.id;
	}

	const paymentMethods = await stripe.paymentMethods.list({
		customer: customerId,
		type: "card",
	});

	if (paymentMethods.data[0]) {
		return paymentMethods.data[0].id;
	}

	const paymentMethod = await stripe.paymentMethods.create({
		type: "card",
		card: { token: "tok_visa" },
	});
	await stripe.paymentMethods.attach(paymentMethod.id, { customer: customerId });
	await stripe.customers.update(customerId, {
		invoice_settings: { default_payment_method: paymentMethod.id },
	});

	return paymentMethod.id;
}

export const createCheckoutSession = action({
	args: { courseId: v.id("courses"), origin: v.optional(v.string()) },
	handler: async (ctx, args): Promise<{ checkoutUrl: string | null }> => {
		const user = await requireUser(ctx);
		await enforceRateLimit(user._id, "checkout-rate-limit");
		const appUrl = resolveAppUrl(args.origin);

		const course = await ctx.runQuery(api.courses.getCourseById, {
			courseId: args.courseId,
		});

		if (!course) {
			throw new ConvexError("Course not found");
		}

		const courseImageUrl = toAbsoluteImageUrl(course.imageUrl, appUrl);

		const session = await stripe.checkout.sessions.create({
			customer: user.stripeCustomerId,
			payment_method_types: ["card"],
			line_items: [
				{
					price_data: {
						currency: "usd",
						product_data: {
							name: course.title,
							images: [courseImageUrl],
						},
						unit_amount: Math.round(course.price * 100),
					},
					quantity: 1,
				},
			],
			mode: "payment",
			success_url: `${appUrl}/courses/${args.courseId}/success?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${appUrl}/courses`,

			metadata: {
				courseId: args.courseId,
				userId: user._id,
				courseTitle: course.title,
				courseImageUrl,
			},
		});

		return { checkoutUrl: session.url };
	},
});

export const createProPlanCheckoutSession = action({
	args: { planId: v.union(v.literal("month"), v.literal("year")), origin: v.optional(v.string()) },
	handler: async (ctx, args): Promise<{ checkoutUrl: string | null }> => {
		const user = await requireUser(ctx);
		await enforceRateLimit(user._id, "pro-plan-rate-limit");
		const appUrl = resolveAppUrl(args.origin);

		let priceId;
		if (args.planId === "month") {
			priceId = process.env.STRIPE_MONTHLY_PRICE_ID;
		} else if (args.planId === "year") {
			priceId = process.env.STRIPE_YEARLY_PRICE_ID;
		}

		if (!priceId) {
			throw new ConvexError("PriceId not provided");
		}

		const session = await stripe.checkout.sessions.create({
			customer: user.stripeCustomerId,
			line_items: [{ price: priceId, quantity: 1 }],
			mode: "subscription",
			success_url: `${appUrl}/pro/success?session_id={CHECKOUT_SESSION_ID}&year=${args.planId === "year"}`,
			cancel_url: `${appUrl}/pro`,

			metadata: { userId: user._id, planId: args.planId },
		});

		return { checkoutUrl: session.url };
	},
});

export const completeDemoCoursePurchase = action({
	args: { courseId: v.id("courses") },
	handler: async (ctx, args): Promise<{ successPath: string }> => {
		const user = await requireUser(ctx);
		assertDemoCheckout(user.email);
		await enforceRateLimit(user._id, "demo-checkout-rate-limit");

		const course = await ctx.runQuery(api.courses.getCourseById, {
			courseId: args.courseId,
		});

		if (!course) {
			throw new ConvexError("Course not found");
		}

		const access = await ctx.runQuery(api.users.getUserAccess, {
			userId: user._id,
			courseId: args.courseId,
		});

		if (access.hasAccess) {
			return { successPath: `/courses/${args.courseId}` };
		}

		const paymentMethodId = await getDemoPaymentMethodId(user.stripeCustomerId);
		const paymentIntent = await stripe.paymentIntents.create({
			amount: Math.round(course.price * 100),
			currency: "usd",
			customer: user.stripeCustomerId,
			payment_method: paymentMethodId,
			off_session: true,
			confirm: true,
			metadata: {
				courseId: args.courseId,
				userId: user._id,
				demo: "true",
			},
		});

		if (paymentIntent.status !== "succeeded") {
			throw new ConvexError("Demo payment could not be completed.");
		}

		await ctx.runMutation(internal.purchases.recordPurchase, {
			userId: user._id,
			courseId: args.courseId,
			amount: paymentIntent.amount,
			stripePurchaseId: paymentIntent.id,
		});

		return {
			successPath: `/courses/${args.courseId}/success?session_id=${paymentIntent.id}`,
		};
	},
});

export const completeDemoProSubscription = action({
	args: { planId: v.union(v.literal("month"), v.literal("year")) },
	handler: async (ctx, args): Promise<{ successPath: string }> => {
		const user = await requireUser(ctx);
		assertDemoCheckout(user.email);
		await enforceRateLimit(user._id, "demo-pro-rate-limit");

		const existingSubscription = await ctx.runQuery(api.subscriptions.getUserSubscription, {
			userId: user._id,
		});

		if (existingSubscription?.status === "active") {
			throw new ConvexError("This demo account already has an active subscription.");
		}

		const priceId =
			args.planId === "month" ? process.env.STRIPE_MONTHLY_PRICE_ID : process.env.STRIPE_YEARLY_PRICE_ID;

		if (!priceId) {
			throw new ConvexError("PriceId not provided");
		}

		const paymentMethodId = await getDemoPaymentMethodId(user.stripeCustomerId);
		const subscription = await stripe.subscriptions.create({
			customer: user.stripeCustomerId,
			items: [{ price: priceId }],
			default_payment_method: paymentMethodId,
			metadata: { userId: user._id, planId: args.planId, demo: "true" },
		});

		const item = subscription.items.data[0];
		const planType = (item.price.recurring?.interval || item.plan.interval) as "month" | "year";

		await ctx.runMutation(internal.subscriptions.upsertSubscription, {
			userId: user._id,
			stripeSubscriptionId: subscription.id,
			status: subscription.status,
			planType,
			currentPeriodStart: item.current_period_start,
			currentPeriodEnd: item.current_period_end,
			cancelAtPeriodEnd: subscription.cancel_at_period_end,
		});

		return {
			successPath: `/pro/success?session_id=${subscription.id}&year=${args.planId === "year"}`,
		};
	},
});

async function cancelStripeSubscriptions(customerId: string) {
	const subscriptions = await stripe.subscriptions.list({
		customer: customerId,
		status: "all",
		limit: 100,
	});

	for (const subscription of subscriptions.data) {
		if (subscription.status !== "canceled") {
			await stripe.subscriptions.cancel(subscription.id);
		}
	}
}

export const cancelCurrentSubscription = action({
	args: {},
	handler: async (ctx): Promise<{ success: boolean }> => {
		const user = await requireUser(ctx);
		await enforceRateLimit(user._id, "cancel-subscription-rate-limit");

		const subscription = await ctx.runQuery(api.subscriptions.getUserSubscription, {
			userId: user._id,
		});

		if (!subscription) {
			throw new ConvexError("No active subscription to remove.");
		}

		try {
			await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
		} catch (error: any) {
			if (error?.code !== "resource_missing") {
				throw error;
			}
		}

		await ctx.runMutation(internal.subscriptions.clearUserSubscription, {
			userId: user._id,
		});

		return { success: true };
	},
});

export const resetDemoAccount = action({
	args: {},
	handler: async (ctx): Promise<{ success: boolean }> => {
		const user = await requireUser(ctx);
		assertDemoCheckout(user.email);
		await enforceRateLimit(user._id, "reset-demo-rate-limit");

		await cancelStripeSubscriptions(user.stripeCustomerId);

		await ctx.runMutation(internal.subscriptions.clearUserSubscription, {
			userId: user._id,
		});
		await ctx.runMutation(internal.purchases.clearPurchasesForUser, {
			userId: user._id,
		});

		return { success: true };
	},
});

export const fulfillCheckoutSession = action({
	args: { sessionId: v.string() },
	handler: async (ctx, args): Promise<{ success: boolean; mode: string | null }> => {
		const user = await requireUser(ctx);
		const session = await stripe.checkout.sessions.retrieve(args.sessionId, {
			expand: ["subscription"],
		});

		if (session.customer !== user.stripeCustomerId) {
			throw new ConvexError("This checkout session does not belong to the signed-in user.");
		}

		if (session.status !== "complete") {
			throw new ConvexError("Checkout is not complete yet.");
		}

		if (session.mode === "subscription" && session.subscription) {
			const subscription =
				typeof session.subscription === "string"
					? await stripe.subscriptions.retrieve(session.subscription)
					: session.subscription;
			const item = subscription.items.data[0];
			const planType = (item.price.recurring?.interval || item.plan.interval) as "month" | "year";

			await ctx.runMutation(internal.subscriptions.upsertSubscription, {
				userId: user._id,
				stripeSubscriptionId: subscription.id,
				status: subscription.status,
				planType,
				currentPeriodStart: item.current_period_start,
				currentPeriodEnd: item.current_period_end,
				cancelAtPeriodEnd: subscription.cancel_at_period_end,
			});
		}

		if (session.mode === "payment" && session.metadata?.courseId) {
			await ctx.runMutation(internal.purchases.recordPurchase, {
				userId: user._id,
				courseId: session.metadata.courseId as any,
				amount: session.amount_total ?? 0,
				stripePurchaseId: session.id,
			});
		}

		return { success: true, mode: session.mode };
	},
});

export const syncCurrentUser = action({
	args: {},
	handler: async (ctx): Promise<string> => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) {
			throw new ConvexError("Unauthorized");
		}

		const existing = await ctx.runQuery(internal.users.getUserByClerkId, {
			clerkId: identity.subject,
		});
		if (existing) {
			return existing._id;
		}

		const email = identity.email;
		if (!email) {
			throw new ConvexError("Signed-in user is missing an email address.");
		}

		const name = identity.name || identity.nickname || email;
		const existingCustomers = await stripe.customers.list({ email, limit: 1 });
		const customer =
			existingCustomers.data[0] ??
			(await stripe.customers.create({
				email,
				name,
				metadata: { clerkId: identity.subject },
			}));

		return await ctx.runMutation(internal.users.createUser, {
			email,
			name,
			clerkId: identity.subject,
			stripeCustomerId: customer.id,
		});
	},
});
