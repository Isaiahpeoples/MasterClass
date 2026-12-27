"use client";

import { SignInButton, useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { PRO_PLANS } from "@/constants";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { isDemoEmail, isValidEmail } from "@/lib/demo";
import { useRouter } from "next/navigation";
import ResetDemoButton from "@/components/ResetDemoButton";
import Link from "next/link";
import DemoConfirmationEmailField from "@/components/DemoConfirmationEmailField";
import { requestConfirmationEmail, saveConfirmationEmailStatus } from "@/lib/confirmationEmailClient";

const ProPage = () => {
	const [loadingPlan, setLoadingPlan] = useState("");
	const [confirmationEmail, setConfirmationEmail] = useState("");
	const { user, isLoaded: isUserLoaded } = useUser();
	const router = useRouter();
	const isDemoUser = isDemoEmail(user?.primaryEmailAddress?.emailAddress);

	const userData = useQuery(api.users.getCurrentUser, user ? {} : "skip");
	const userSubscription = useQuery(
		api.subscriptions.getUserSubscription,
		userData ? { userId: userData?._id } : "skip"
	);

	const createProPlanCheckoutSession = useAction(api.stripe.createProPlanCheckoutSession);
	const completeDemoProSubscription = useAction(api.stripe.completeDemoProSubscription);

	const handlePlanSelection = async (planId: "month" | "year") => {
		if (!user) {
			toast.error("Please log in to select a plan.", {
				id: "login-error",
				position: "top-center",
				duration: 3000,
			});
			return;
		}

		const trimmedEmail = confirmationEmail.trim();
		if (isDemoUser && trimmedEmail && !isValidEmail(trimmedEmail)) {
			toast.error("Enter a valid email address for the confirmation.");
			return;
		}

		setLoadingPlan(planId);
		try {
			if (isDemoUser) {
				const result = await completeDemoProSubscription({ planId });
				try {
					await requestConfirmationEmail({
						type: "pro",
						recipientEmail: trimmedEmail,
					});
				} catch {
					saveConfirmationEmailStatus({
						sent: false,
						skipped: false,
						email: "",
						error: "Failed to send confirmation email",
					});
				}
				router.push(result.successPath);
				return;
			}

			const result = await createProPlanCheckoutSession({
				planId,
				origin: window.location.origin,
			});
			if (result.checkoutUrl) {
				window.location.href = result.checkoutUrl;
			}
		} catch (error: any) {
			if (error.message.includes("Rate limit exceeded")) {
				toast.error("You've tried too many times. Please try again later.");
			} else {
				toast.error(error.message || "There was an error initiating your purchase. Please try again.");
			}
			console.log(error);
		} finally {
			setLoadingPlan("");
		}
	};

	return (
		<div className='container mx-auto px-4 py-16 max-w-6xl min-h-screen pb-24'>
			<h1 className='text-4xl font-bold text-center mb-4 text-gray-800'>Choose Your Pro Journey</h1>
			<p className='text-xl text-center mb-8 text-gray-600'>
				Unlock premium features and accelerate your learning
			</p>

			{isUserLoaded && !user && (
				<div className='flex flex-col sm:flex-row items-center justify-center gap-3 mb-10'>
					<SignInButton mode='modal'>
						<Button size='lg' variant='outline'>
							Log in to subscribe
						</Button>
					</SignInButton>
				</div>
			)}

			{isDemoUser && (
				<div className='bg-purple-50 border border-purple-200 p-4 mb-8 rounded-md space-y-4'>
					<p className='text-purple-800 text-center'>
						You are signed in as the demo user. Choosing a plan completes a Stripe test subscription
						instantly.
					</p>
					{userSubscription?.status !== "active" && (
						<DemoConfirmationEmailField
							id='demo-pro-confirmation-email'
							value={confirmationEmail}
							onChange={setConfirmationEmail}
							disabled={Boolean(loadingPlan)}
						/>
					)}
				</div>
			)}

			{isUserLoaded && userSubscription?.status === "active" && (
				<div className='bg-blue-50 border-l-4 border-blue-500 p-4 mb-8 rounded-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
					<p className='text-blue-700'>
						You have an active <span className='font-semibold'>{userSubscription.planType}</span>{" "}
						subscription.
					</p>
					<div className='flex flex-col sm:flex-row gap-2'>
						<Link href='/billing'>
							<Button variant='outline' size='sm'>
								Manage Subscription
							</Button>
						</Link>
						{isDemoUser && <ResetDemoButton redirectTo='/pro' />}
					</div>
				</div>
			)}

			<div className='grid md:grid-cols-2 gap-8 items-stretch'>
				{PRO_PLANS.map((plan) => (
					<Card
						key={plan.id}
						className={`
               flex flex-col transition-all duration-300 bg-white/90 ${
									plan.highlighted
										? "border-purple-400 shadow-lg hover:shadow-xl"
										: "hover:border-purple-200 hover:shadow-md"
								}
          `}
					>
						<CardHeader className='flex-grow'>
							{plan.highlighted && (
								<p className='text-xs font-semibold uppercase tracking-wide text-purple-600 mb-2'>
									Recommended
								</p>
							)}
							<CardTitle className={`text-2xl ${plan.highlighted ? "text-purple-600" : "text-gray-800"}`}>
								{plan.title}
							</CardTitle>

							<CardDescription className='mt-2'>
								<span className='text-3xl font-bold text-gray-900'>{plan.price}</span>
								<span className='text-gray-600 ml-1'>{plan.period}</span>
							</CardDescription>
						</CardHeader>

						<CardContent>
							<ul className='space-y-3'>
								{plan.features.map((feature, fIdx) => (
									<li key={fIdx} className='flex items-center'>
										<Check
											className={`h-5 w-5 ${plan.highlighted ? "text-purple-500" : "text-green-500"} mr-2 flex-shrink-0`}
										/>
										<span className='text-gray-700'>{feature}</span>
									</li>
								))}
							</ul>
						</CardContent>

						<CardFooter className='mt-auto'>
							<Button
								className={`w-full py-6 text-lg ${
									plan.highlighted
										? "bg-purple-600 hover:bg-purple-700 text-white"
										: "bg-white text-purple-600 border-2 border-purple-600 hover:bg-purple-50"
								}`}
								onClick={() => handlePlanSelection(plan.id as "month" | "year")}
								disabled={
									!!loadingPlan ||
									userSubscription?.status === "active"
								}
							>
								{loadingPlan === plan.id ? (
									<>
										<Loader2Icon className='mr-2 size-4 animate-spin' />
										Processing...
									</>
								) : isUserLoaded &&
								  userSubscription?.status === "active" &&
								  userSubscription.planType === plan.id ? (
									"Current Plan"
								) : isUserLoaded && userSubscription?.status === "active" ? (
									"Plan Active"
								) : isDemoUser ? (
									`Demo: ${plan.ctaText}`
								) : (
									plan.ctaText
								)}
							</Button>
						</CardFooter>
					</Card>
				))}
			</div>
		</div>
	);
};

export default ProPage;
