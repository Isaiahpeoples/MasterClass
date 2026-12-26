"use client";

import { useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle2, CreditCard, Loader2, Trash2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";
import { isDemoEmail } from "@/lib/demo";
import ResetDemoButton from "@/components/ResetDemoButton";

const BillingPage = () => {
	const { user } = useUser();
	const [isLoading, setIsLoading] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const isDemoUser = isDemoEmail(user?.primaryEmailAddress?.emailAddress);
	const cancelCurrentSubscription = useAction(api.stripe.cancelCurrentSubscription);

	const userData = useQuery(api.users.getCurrentUser, user ? {} : "skip");

	const subscription = useQuery(api.subscriptions.getUserSubscription, userData ? { userId: userData?._id } : "skip");

	const handleManageBilling = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/create-billing-portal", { method: "POST" });
			const { url } = await response.json();
			if (url) window.location.href = url;
			else throw new Error("Failed to create billing portal");
		} catch (error: any) {
			toast.error(error.message || "Something went wrong. Please try again later.");
		} finally {
			setIsLoading(false);
		}
	};

	const handleRemoveSubscription = async () => {
		const confirmed = window.confirm(
			"Remove this subscription now? You will lose Pro access and can subscribe again afterward."
		);
		if (!confirmed) return;

		setIsRemoving(true);
		try {
			await cancelCurrentSubscription({});
			toast.success("Subscription removed.");
		} catch (error: any) {
			toast.error(error.message || "Unable to remove the subscription.");
		} finally {
			setIsRemoving(false);
		}
	};

	const formatDate = (timestamp: number): string => {
		const date = new Date(timestamp * 1000);

		const options: Intl.DateTimeFormatOptions = {
			year: "numeric",
			month: "long",
			day: "numeric",
		};

		return date.toLocaleDateString("en-US", options);
	};

	if (!user) {
		return (
			<div className='flex items-center justify-center min-h-[60vh]'>
				<p className='text-muted-foreground'>Sign in to manage billing.</p>
			</div>
		);
	}

	if (!userData || subscription === undefined) {
		return (
			<div className='flex items-center justify-center min-h-[60vh]'>
				<Loader2 className='w-8 h-8 animate-spin text-purple-600' />
			</div>
		);
	}

	return (
		<div className='container mx-auto py-12 px-4 max-w-4xl '>
			<h1 className='text-4xl font-bold mb-8 text-center text-gray-800'>Billing Management</h1>
			<Card className='w-full shadow-lg border-0 overflow-hidden'>
				{subscription ? (
					<>
						<CardHeader className='pb-0'>
							<CardTitle className='text-2xl text-gray-800 flex items-center gap-2'>
								<CheckCircle2 className='h-6 w-6 text-green-500' />
								Active Subscription
							</CardTitle>
							<CardDescription className='text-gray-600'>
								Manage your subscription details below
							</CardDescription>
						</CardHeader>

						<CardContent className='space-y-6 pt-6'>
							<div className='grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg'>
								<div>
									<p className='text-sm font-medium text-gray-500'>Plan</p>
									<p className='text-lg font-semibold text-gray-800 capitalize'>
										{subscription.planType}
									</p>
								</div>

								<div>
									<p className='text-sm font-medium text-gray-500'>Status</p>
									<p className='text-lg font-semibold text-gray-800 capitalize'>
										{subscription.status}
									</p>
								</div>
								<div className='col-span-2'>
									<p className='text-sm font-medium text-gray-500'>Next billing date</p>
									<p className='text-lg font-semibold text-gray-800'>
										{formatDate(subscription.currentPeriodEnd)}
									</p>
								</div>
							</div>
							{subscription.cancelAtPeriodEnd && (
								<div className='flex items-center bg-yellow-50 p-4 rounded-lg text-yellow-700'>
									<AlertTriangle className='h-5 w-5 mr-3 flex-shrink-0' />
									<p className='text-sm'>
										Your subscription will be cancelled at the end of the current billing period.
									</p>
								</div>
							)}
						</CardContent>

						<CardFooter className='flex flex-col sm:flex-row justify-end gap-3 bg-gray-50 mt-6'>
							{isDemoUser && <ResetDemoButton redirectTo='/billing' />}
							<Button
								variant='outline'
								onClick={handleRemoveSubscription}
								disabled={isRemoving || isLoading}
								className='text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700'
							>
								{isRemoving ? (
									<>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										Removing...
									</>
								) : (
									<>
										<Trash2 className='mr-2 h-4 w-4' />
										Remove Subscription
									</>
								)}
							</Button>
							<Button
								onClick={handleManageBilling}
								disabled={isLoading || isRemoving}
								className='bg-purple-600 hover:bg-purple-700 text-white'
							>
								{isLoading ? (
									<>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										Processing...
									</>
								) : (
									"Manage Billing"
								)}
							</Button>
						</CardFooter>
					</>
				) : (
					<>
						<div className='bg-gradient-to-r from-gray-200 to-gray-300 h-2 w-full'></div>
						<CardHeader>
							<CardTitle className='text-2xl text-gray-800 flex items-center gap-2'>
								<CreditCard className='h-6 w-6 text-gray-600' />
								No Active Subscription
							</CardTitle>
							<CardDescription className='text-gray-600'>
								Upgrade to Pro to unlock premium features
							</CardDescription>
						</CardHeader>
						<CardContent className='text-center py-12'>
							<p className='text-lg mb-6 text-gray-700'>
								Get access to exclusive content and features with our Pro plan.
							</p>
							<div className='flex flex-col sm:flex-row items-center justify-center gap-3'>
								<Link href='/pro'>
									<Button className='bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-full transition-all duration-200 ease-in-out transform hover:scale-105 hover:shadow-lg'>
										<Zap className='mr-2 h-5 w-5' />
										Explore Pro Plans
									</Button>
								</Link>
								{isDemoUser && <ResetDemoButton redirectTo='/courses' />}
							</div>
						</CardContent>
					</>
				)}
			</Card>
		</div>
	);
};
export default BillingPage;
