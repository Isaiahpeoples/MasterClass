"use client";

import { SignInButton, useUser } from "@clerk/nextjs";
import { useAction } from "convex/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "../../../../convex/_generated/api";
import { Check, Clock, Loader2, Rocket, Star } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmationEmailNotice from "@/components/ConfirmationEmailNotice";

const SuccessPageContent = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { user, isLoaded } = useUser();
	const fulfillCheckoutSession = useAction(api.stripe.fulfillCheckoutSession);
	const isYearly = searchParams.get("year") === "true";
	const sessionId = searchParams.get("session_id");
	const [isSyncing, setIsSyncing] = useState(Boolean(sessionId?.startsWith("cs_")));

	useEffect(() => {
		if (!isLoaded || !sessionId?.startsWith("cs_")) {
			setIsSyncing(false);
			return;
		}

		if (!user) {
			setIsSyncing(false);
			return;
		}

		let cancelled = false;

		fulfillCheckoutSession({ sessionId })
			.catch((error: any) => {
				if (!cancelled) {
					toast.error(error.message || "Payment completed, but the subscription could not be synced yet.");
				}
			})
			.finally(() => {
				if (!cancelled) setIsSyncing(false);
			});

		return () => {
			cancelled = true;
		};
	}, [fulfillCheckoutSession, isLoaded, sessionId, user]);

	const benefits = isYearly
		? [
				"Access to all premium courses for a full year",
				"Save 17% compared to monthly subscription",
				"Priority support",
				"Exclusive yearly member events",
				"Early access to new courses and features",
			]
		: [
				"Access to all premium courses",
				"Priority support",
				"Exclusive community features",
				"Monthly live Q&A sessions",
			];

	if (!isLoaded || isSyncing) {
		return (
			<div className='container mx-auto px-4 py-16 max-w-4xl min-h-[60vh] flex items-center justify-center'>
				<Loader2 className='h-8 w-8 animate-spin text-purple-600' />
			</div>
		);
	}

	if (!user) {
		return (
			<div className='container mx-auto px-4 py-16 max-w-xl text-center'>
				<h1 className='text-3xl font-bold mb-3'>Payment received</h1>
				<p className='text-muted-foreground mb-6'>
					Sign back in to finish activating your Pro subscription.
				</p>
				<SignInButton mode='modal'>
					<Button>Sign in to continue</Button>
				</SignInButton>
			</div>
		);
	}

	return (
		<div className='container mx-auto px-4 py-8 md:py-16 max-w-4xl h-screen'>
			<Card className='w-full overflow-hidden'>
				<div
					className={`w-full h-2 ${isYearly ? "bg-gradient-to-r from-purple-500 to-pink-500" : "bg-blue-500"}`}
				/>
				<CardHeader className='text-center'>
					<div className='flex justify-center mb-4'>
						{isYearly ? (
							<Badge variant='secondary' className='text-lg px-3 py-1'>
								<Star className='mr-1 h-5 w-5 text-yellow-500' />
								Yearly Pro
							</Badge>
						) : (
							<Badge variant='secondary' className='text-lg px-3 py-1'>
								<Clock className='mr-1 h-5 w-5 text-blue-500' />
								Monthly Pro
							</Badge>
						)}
					</div>
					<CardTitle className='text-3xl md:text-4xl font-bold mb-2 text-primary'>Welcome to Pro!</CardTitle>
					<CardDescription className='text-lg md:text-xl'>
						You&apos;ve successfully subscribed to our {isYearly ? "Yearly" : "Monthly"} Pro plan.
					</CardDescription>
					<div className='mt-3'>
						<ConfirmationEmailNotice />
					</div>
				</CardHeader>
				<CardContent>
					<div className='space-y-6'>
						<h3 className='text-xl md:text-2xl font-semibold'>Your Pro Benefits:</h3>
						<ul className='space-y-3'>
							{benefits.map((benefit, index) => (
								<li key={index} className='flex items-center space-x-3 text-sm md:text-base'>
									<Check
										className={`flex-shrink-0 h-6 w-6 ${isYearly ? "text-purple-500" : "text-green-500"}`}
									/>
									<span>{benefit}</span>
								</li>
							))}
						</ul>
					</div>
				</CardContent>
				<CardFooter className='flex flex-col space-y-4'>
					<Button className='w-full text-lg' size='lg' onClick={() => router.push("/courses")}>
						<Rocket className='mr-2 h-5 w-5' /> Start Your Pro Journey
					</Button>
					<p className='text-sm text-muted-foreground text-center'>
						Excited to get started? Explore your new Pro features now!
					</p>
				</CardFooter>
			</Card>
		</div>
	);
};

const SuccessPage = () => {
	return (
		<Suspense fallback={<div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl h-screen flex items-center justify-center">Loading...</div>}>
			<SuccessPageContent />
		</Suspense>
	);
};

export default SuccessPage;
