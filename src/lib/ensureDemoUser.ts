import { clerkClient } from "@clerk/nextjs/server";
import { api } from "../../convex/_generated/api";
import { DEMO_USER_EMAIL, DEMO_USER_NAME } from "./demo";
import stripe from "./stripe";
import { convexServer, getConvexServerSecret } from "./convexServer";

async function ensureStripeCustomer(clerkId: string, email: string) {
	const existingCustomers = await stripe.customers.list({ email, limit: 1 });
	const customer =
		existingCustomers.data[0] ??
		(await stripe.customers.create({
			email,
			name: DEMO_USER_NAME,
			metadata: { clerkId, demo: "true" },
		}));

	const paymentMethods = await stripe.paymentMethods.list({
		customer: customer.id,
		type: "card",
	});

	if (paymentMethods.data.length === 0) {
		const paymentMethod = await stripe.paymentMethods.create({
			type: "card",
			card: { token: "tok_visa" },
		});

		await stripe.paymentMethods.attach(paymentMethod.id, { customer: customer.id });
		await stripe.customers.update(customer.id, {
			invoice_settings: { default_payment_method: paymentMethod.id },
		});
	} else if (!customer.invoice_settings.default_payment_method) {
		await stripe.customers.update(customer.id, {
			invoice_settings: { default_payment_method: paymentMethods.data[0].id },
		});
	}

	return customer;
}

async function resetDemoAccountState(clerkId: string, customerId: string) {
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

	const serverSecret = getConvexServerSecret();
	const convexUser = await convexServer.query(api.server.getUserByClerkId, { clerkId, serverSecret });
	if (!convexUser) return;

	await convexServer.mutation(api.server.clearUserSubscription, { userId: convexUser._id, serverSecret });
	await convexServer.mutation(api.server.clearPurchasesForUser, { userId: convexUser._id, serverSecret });
}

export async function ensureDemoUser() {
	if (!process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
		throw new Error("Demo login is only available with Stripe test keys.");
	}

	const client = await clerkClient();
	const existingUsers = await client.users.getUserList({
		emailAddress: [DEMO_USER_EMAIL],
		limit: 1,
	});

	const clerkUser =
		existingUsers.data[0] ??
		(await client.users.createUser({
			emailAddress: [DEMO_USER_EMAIL],
			firstName: "Demo",
			lastName: "User",
			skipPasswordRequirement: true,
			publicMetadata: { demo: true },
		}));

	const customer = await ensureStripeCustomer(clerkUser.id, DEMO_USER_EMAIL);

	const serverSecret = getConvexServerSecret();
	const convexUser = await convexServer.query(api.server.getUserByClerkId, {
		clerkId: clerkUser.id,
		serverSecret,
	});

	if (!convexUser) {
		await convexServer.mutation(api.server.createUser, {
			email: DEMO_USER_EMAIL,
			name: DEMO_USER_NAME,
			clerkId: clerkUser.id,
			stripeCustomerId: customer.id,
			serverSecret,
		});
	}

	await resetDemoAccountState(clerkUser.id, customer.id);

	const signInToken = await client.signInTokens.createSignInToken({
		userId: clerkUser.id,
		expiresInSeconds: 60,
	});

	return signInToken.token;
}
