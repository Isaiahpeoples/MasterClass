import Stripe from "stripe";
import stripe from "@/lib/stripe";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import resend from "@/lib/resend";
import PurchaseConfirmationEmail from "@/emails/PurchaseConfirmationEmail";
import ProPlanActivatedEmail from "@/emails/ProPlanActivatedEmail";
import { convexServer, getConvexServerSecret } from "@/lib/convexServer";

export async function POST(req: Request) {
	const body = await req.text();
	const signature = req.headers.get("Stripe-Signature") as string;

	let event: Stripe.Event;

	try {
		event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		console.log(`Webhook signature verification failed.`, err.message);
		return new Response("Webhook signature verification failed.", { status: 400 });
	}

	try {
		switch (event.type) {
			case "checkout.session.completed":
				await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
				break;
			case "customer.subscription.created":
			case "customer.subscription.updated":
				await handleSubscriptionUpsert(event.data.object as Stripe.Subscription, event.type);
				break;
			case "customer.subscription.deleted":
				await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
				break;
			default:
				console.log(`Unhandled event type: ${event.type}`);
				break;
		}
	} catch (error: any) {
		console.error(`Error processing webhook (${event.type}):`, error);
		return new Response("Error processing webhook", { status: 400 });
	}

	return new Response(null, { status: 200 });
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
	const courseId = session.metadata?.courseId;
	const stripeCustomerId = session.customer as string;
	const serverSecret = getConvexServerSecret();

	if (!courseId) {
		return;
	}

	if (!stripeCustomerId) {
		throw new Error("Missing stripeCustomerId");
	}

	const user = await convexServer.query(api.server.getUserByStripeCustomerId, {
		stripeCustomerId,
		serverSecret,
	});

	if (!user) {
		throw new Error("User not found");
	}

	await convexServer.mutation(api.server.recordPurchase, {
		userId: user._id,
		courseId: courseId as Id<"courses">,
		amount: session.amount_total as number,
		stripePurchaseId: session.id,
		serverSecret,
	});

	if (
		session.metadata &&
		session.metadata.courseTitle &&
		session.metadata.courseImageUrl &&
		process.env.NODE_ENV === "production"
	) {
		await resend.emails.send({
			from: "MasterClass <master-class.fun@master-class.fun>",
			to: user.email,
			subject: "Purchase Confirmed",
			react: PurchaseConfirmationEmail({
				customerName: user.name,
				courseTitle: session.metadata?.courseTitle,
				courseImage: session.metadata?.courseImageUrl,
				courseUrl: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${courseId}`,
				purchaseAmount: session.amount_total! / 100,
			}),
		});
	}
}

async function handleSubscriptionUpsert(subscription: Stripe.Subscription, eventType: string) {
	if (subscription.status !== "active" || !subscription.latest_invoice) {
		console.log(`Skipping subscription ${subscription.id} - Status: ${subscription.status}`);
		return;
	}

	const stripeCustomerId = subscription.customer as string;
	const serverSecret = getConvexServerSecret();
	const user = await convexServer.query(api.server.getUserByStripeCustomerId, {
		stripeCustomerId,
		serverSecret,
	});

	if (!user) {
		throw new Error(`User not found for stripe customer id: ${stripeCustomerId}`);
	}

	const item = subscription.items.data[0];
	const planType = (item.price.recurring?.interval || item.plan.interval) as "month" | "year";

	await convexServer.mutation(api.server.upsertSubscription, {
		userId: user._id,
		stripeSubscriptionId: subscription.id,
		status: subscription.status,
		planType,
		currentPeriodStart: item.current_period_start,
		currentPeriodEnd: item.current_period_end,
		cancelAtPeriodEnd: subscription.cancel_at_period_end,
		serverSecret,
	});
	console.log(`Successfully processed ${eventType} for subscription ${subscription.id}`);

	const isCreation = eventType === "customer.subscription.created";

	if (isCreation && process.env.NODE_ENV === "production") {
		await resend.emails.send({
			from: "MasterClass <master-class.fun@master-class.fun>",
			to: user.email,
			subject: "Welcome to MasterClass Pro!",
			react: ProPlanActivatedEmail({
				name: user.name,
				planType,
				currentPeriodStart: item.current_period_start,
				currentPeriodEnd: item.current_period_end,
				url: process.env.NEXT_PUBLIC_APP_URL!,
			}),
		});
	}
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
	await convexServer.mutation(api.server.removeSubscription, {
		stripeSubscriptionId: subscription.id,
		serverSecret: getConvexServerSecret(),
	});
	console.log(`Successfully deleted subscription ${subscription.id}`);
}
