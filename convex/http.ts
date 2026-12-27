import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { Webhook } from "svix";
import { WebhookEvent } from "@clerk/nextjs/server";
import { internal } from "./_generated/api";
import stripe from "../src/lib/stripe";
import resend from "../src/lib/resend";
import WelcomeEmail from "../src/emails/WelcomeEmail";
import Stripe from "stripe";

const http = httpRouter();

const clerkWebhook = httpAction(async (ctx, request) => {
	const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
	if (!webhookSecret) {
		throw new Error("Missing CLERK_WEBHOOK_SECRET environment variable");
	}

	const svix_id = request.headers.get("svix-id");
	const svix_signature = request.headers.get("svix-signature");
	const svix_timestamp = request.headers.get("svix-timestamp");

	if (!svix_id || !svix_signature || !svix_timestamp) {
		return new Response("Error occurred -- no svix headers", {
			status: 400,
		});
	}

	const payload = await request.json();
	const body = JSON.stringify(payload);

	const wh = new Webhook(webhookSecret);
	let evt: WebhookEvent;

	try {
		evt = wh.verify(body, {
			"svix-id": svix_id,
			"svix-timestamp": svix_timestamp,
			"svix-signature": svix_signature,
		}) as WebhookEvent;
	} catch (err) {
		console.error("Error verifying webhook:", err);
		return new Response("Error occurred", { status: 400 });
	}

	if (evt.type === "user.created") {
		const { id, email_addresses, first_name, last_name } = evt.data;
		const email = email_addresses[0]?.email_address;
		const name = `${first_name || ""} ${last_name || ""}`.trim();

		if (!email) {
			return new Response("Missing email address", { status: 400 });
		}

		try {
			const customer = await stripe.customers.create({
				email,
				name,
				metadata: { clerkId: id },
			});

			await ctx.runMutation(internal.users.createUser, {
				email,
				name,
				clerkId: id,
				stripeCustomerId: customer.id,
			});

			await resend.emails.send({
				from: process.env.RESEND_FROM_EMAIL || "MasterClass <no-reply@master-class.dev>",
				to: email,
				subject: "Welcome to MasterClass!",
				react: WelcomeEmail({
					name,
					url: (() => {
						const configured = process.env.NEXT_PUBLIC_APP_URL || "https://master-class.dev";
						try {
							const appUrl = new URL(configured);
							if (appUrl.hostname === "localhost" || appUrl.hostname === "127.0.0.1") {
								return "https://master-class.dev";
							}
							return appUrl.origin;
						} catch {
							return "https://master-class.dev";
						}
					})(),
				}),
			});
		} catch (error) {
			console.error("Error creating user in Convex", error);
			return new Response("Error creating user", { status: 500 });
		}
	}
	return new Response("Webhook processed successfully", { status: 200 });
});

async function handleCheckoutSessionCompleted(ctx: any, session: Stripe.Checkout.Session) {
	const courseId = session.metadata?.courseId;
	const stripeCustomerId = session.customer as string;

	if (!courseId) {
		return;
	}

	if (!stripeCustomerId) {
		throw new Error("Missing stripeCustomerId");
	}

	const user = await ctx.runQuery(internal.users.getUserByStripeCustomerId, { stripeCustomerId });
	if (!user) {
		throw new Error("User not found");
	}

	await ctx.runMutation(internal.purchases.recordPurchase, {
		userId: user._id,
		courseId: courseId as any,
		amount: session.amount_total as number,
		stripePurchaseId: session.id,
	});
}

async function handleSubscriptionUpsert(ctx: any, subscription: Stripe.Subscription) {
	if (subscription.status !== "active" || !subscription.latest_invoice) {
		return;
	}

	const stripeCustomerId = subscription.customer as string;
	const user = await ctx.runQuery(internal.users.getUserByStripeCustomerId, { stripeCustomerId });
	if (!user) {
		throw new Error(`User not found for stripe customer id: ${stripeCustomerId}`);
	}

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

async function handleSubscriptionDeleted(ctx: any, subscription: Stripe.Subscription) {
	await ctx.runMutation(internal.subscriptions.removeSubscription, {
		stripeSubscriptionId: subscription.id,
	});
}

const stripeWebhook = httpAction(async (ctx, request) => {
	const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
	if (!webhookSecret) {
		return new Response("Missing STRIPE_WEBHOOK_SECRET", { status: 500 });
	}

	const signature = request.headers.get("stripe-signature");
	if (!signature) {
		return new Response("Missing Stripe signature", { status: 400 });
	}

	const body = await request.text();
	let event: Stripe.Event;

	try {
		event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
	} catch (error: any) {
		console.error("Stripe webhook signature verification failed.", error.message);
		return new Response("Webhook signature verification failed.", { status: 400 });
	}

	try {
		switch (event.type) {
			case "checkout.session.completed":
				await handleCheckoutSessionCompleted(ctx, event.data.object as Stripe.Checkout.Session);
				break;
			case "customer.subscription.created":
			case "customer.subscription.updated":
				await handleSubscriptionUpsert(ctx, event.data.object as Stripe.Subscription);
				break;
			case "customer.subscription.deleted":
				await handleSubscriptionDeleted(ctx, event.data.object as Stripe.Subscription);
				break;
			default:
				break;
		}
	} catch (error) {
		console.error(`Error processing Stripe webhook (${event.type}):`, error);
		return new Response("Error processing webhook", { status: 400 });
	}

	return new Response(null, { status: 200 });
});

http.route({
	path: "/clerk-webhook",
	method: "POST",
	handler: clerkWebhook,
});

http.route({
	path: "/stripe-webhook",
	method: "POST",
	handler: stripeWebhook,
});

export default http;
