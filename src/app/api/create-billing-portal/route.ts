import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { api } from "../../../../convex/_generated/api";
import stripe from "@/lib/stripe";
import { convexServer, getConvexServerSecret } from "@/lib/convexServer";

export async function POST(req: Request) {
	const { userId } = await auth();
	const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL;

	if (!userId) {
		return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
	}

	try {
		const user = await convexServer.query(api.server.getUserByClerkId, {
			clerkId: userId,
			serverSecret: getConvexServerSecret(),
		});

		if (!user || !user.stripeCustomerId) {
			return NextResponse.json({ error: "User not found or no Stripe customer ID" }, { status: 404 });
		}

		const session = await stripe.billingPortal.sessions.create({
			customer: user.stripeCustomerId,
			return_url: `${origin}/billing`,
		});

		return NextResponse.json({ url: session.url });
	} catch (error) {
		console.error("Error creating billing portal session:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}
