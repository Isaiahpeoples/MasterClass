import { auth, currentUser } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { convexServer, getConvexServerSecret } from "@/lib/convexServer";
import { isDemoEmail, isValidEmail } from "@/lib/demo";
import {
	getEmailAppUrl,
	sendProPlanActivatedEmail,
	sendPurchaseConfirmationEmail,
	toAbsoluteImageUrl,
} from "@/lib/email";
import stripe from "@/lib/stripe";

export async function POST(request: Request) {
	try {
		const user = await currentUser();
		if (!user) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const signedInEmail = user.emailAddresses[0]?.emailAddress;
		if (!signedInEmail) {
			return NextResponse.json({ error: "No email address on this account" }, { status: 400 });
		}

		const body = await request.json();
		const type = body?.type;
		const requestedEmail = typeof body?.recipientEmail === "string" ? body.recipientEmail.trim() : "";
		const isDemoUser = isDemoEmail(signedInEmail);

		if (isDemoUser && !requestedEmail) {
			return NextResponse.json(
				{ message: "Confirmation email skipped", skipped: true, email: "" },
				{ status: 200 }
			);
		}

		if (isDemoUser && !isValidEmail(requestedEmail)) {
			return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
		}

		const destinationEmail = isDemoUser ? requestedEmail : signedInEmail;
		const convexUser = await convexServer.query(api.server.getUserByClerkId, {
			clerkId: user.id,
			serverSecret: getConvexServerSecret(),
		});

		if (!convexUser) {
			return NextResponse.json({ error: "User not found" }, { status: 404 });
		}

		const { getToken } = await auth();
		const token = await getToken({ template: "convex" });
		if (!token) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const authedConvex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
		authedConvex.setAuth(token);
		const appUrl = getEmailAppUrl();

		if (type === "purchase") {
			const courseId = body?.courseId;
			if (!courseId || typeof courseId !== "string") {
				return NextResponse.json({ error: "Missing course" }, { status: 400 });
			}

			const access = await authedConvex.query(api.users.getUserAccess, {
				userId: convexUser._id,
				courseId: courseId as Id<"courses">,
			});

			if (!access.hasAccess) {
				return NextResponse.json({ error: "Course purchase not found" }, { status: 403 });
			}

			const course = await authedConvex.query(api.courses.getCourseById, {
				courseId: courseId as Id<"courses">,
			});

			if (!course) {
				return NextResponse.json({ error: "Course not found" }, { status: 404 });
			}

			const { data, error } = await sendPurchaseConfirmationEmail({
				to: destinationEmail,
				customerName: convexUser.name,
				courseTitle: course.title,
				courseImage: toAbsoluteImageUrl(course.imageUrl, appUrl),
				courseUrl: `${appUrl}/courses/${courseId}`,
				purchaseAmount: course.price,
			});

			if (error) {
				console.error("Resend error:", error);
				return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
			}

			return NextResponse.json(
				{ message: "Email sent successfully", emailId: data?.id, email: destinationEmail },
				{ status: 200 }
			);
		}

		if (type === "pro") {
			const subscription = await authedConvex.query(api.subscriptions.getUserSubscription, {
				userId: convexUser._id,
			});

			if (!subscription || subscription.status !== "active") {
				const stripeSubscriptions = await stripe.subscriptions.list({
					customer: convexUser.stripeCustomerId,
					status: "active",
					limit: 1,
				});

				if (!stripeSubscriptions.data[0]) {
					return NextResponse.json({ error: "Active subscription not found" }, { status: 403 });
				}
			}

			const activeSubscription =
				subscription?.status === "active"
					? subscription
					: null;

			let planType = activeSubscription?.planType;
			let currentPeriodStart = activeSubscription?.currentPeriodStart;
			let currentPeriodEnd = activeSubscription?.currentPeriodEnd;

			if (!planType || !currentPeriodStart || !currentPeriodEnd) {
				const stripeSubscriptions = await stripe.subscriptions.list({
					customer: convexUser.stripeCustomerId,
					status: "active",
					limit: 1,
				});
				const stripeSubscription = stripeSubscriptions.data[0];
				const item = stripeSubscription?.items.data[0];
				planType = (item?.price.recurring?.interval || "month") as "month" | "year";
				currentPeriodStart = item?.current_period_start || Math.floor(Date.now() / 1000);
				currentPeriodEnd = item?.current_period_end || currentPeriodStart;
			}

			const { data, error } = await sendProPlanActivatedEmail({
				to: destinationEmail,
				name: convexUser.name,
				planType,
				currentPeriodStart,
				currentPeriodEnd,
				url: appUrl,
			});

			if (error) {
				console.error("Resend error:", error);
				return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
			}

			return NextResponse.json(
				{ message: "Email sent successfully", emailId: data?.id, email: destinationEmail },
				{ status: 200 }
			);
		}

		return NextResponse.json({ error: "Unknown confirmation type" }, { status: 400 });
	} catch (error) {
		console.error("Email sending error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}
