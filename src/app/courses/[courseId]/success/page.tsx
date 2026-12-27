"use client";

import { SignInButton, useUser } from "@clerk/nextjs";
import { useAction } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "../../../../../convex/_generated/api";
import { CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmationEmailNotice from "@/components/ConfirmationEmailNotice";

const CourseSuccessPage = ({ params, searchParams }: { params: { courseId: string }; searchParams: { session_id: string } }) => {
	const { courseId } = params;
	const { session_id } = searchParams;
	const { user, isLoaded } = useUser();
	const fulfillCheckoutSession = useAction(api.stripe.fulfillCheckoutSession);
	const [isSyncing, setIsSyncing] = useState(Boolean(session_id?.startsWith("cs_")));

	useEffect(() => {
		if (!isLoaded || !session_id?.startsWith("cs_")) {
			setIsSyncing(false);
			return;
		}

		if (!user) {
			setIsSyncing(false);
			return;
		}

		let cancelled = false;

		fulfillCheckoutSession({ sessionId: session_id })
			.catch((error: any) => {
				if (!cancelled) {
					toast.error(error.message || "Payment completed, but course access could not be synced yet.");
				}
			})
			.finally(() => {
				if (!cancelled) setIsSyncing(false);
			});

		return () => {
			cancelled = true;
		};
	}, [fulfillCheckoutSession, isLoaded, session_id, user]);

	if (!isLoaded || isSyncing) {
		return (
			<div className='container mx-auto py-12 px-4 min-h-[50vh] flex items-center justify-center'>
				<Loader2 className='h-8 w-8 animate-spin text-purple-600' />
			</div>
		);
	}

	if (!user) {
		return (
			<div className='container mx-auto py-12 px-4 max-w-xl text-center'>
				<h1 className='text-3xl font-bold mb-3'>Payment received</h1>
				<p className='text-muted-foreground mb-6'>Sign back in to unlock your course.</p>
				<SignInButton mode='modal'>
					<Button>Sign in to continue</Button>
				</SignInButton>
			</div>
		);
	}

	return (
		<div className='container mx-auto py-12 px-4'>
			<Card className='max-w-2xl mx-auto'>
				<CardHeader className='text-center'>
					<CheckCircle className='size-16 text-green-500 mx-auto mb-4' />
					<CardTitle className='text-3xl font-bold text-green-700'>Purchase Successful!</CardTitle>
				</CardHeader>

				<CardContent className='text-center space-y-6'>
					<p className='text-xl text-gray-600'>
						Thank you for enrolling our course. Your journey to new skills and knowledge begins now!
					</p>
					<ConfirmationEmailNotice />

					<div className='bg-gray-100 p-4 rounded-md'>
						<p className='text-sm text-gray-500'>Transaction ID: {session_id}</p>
					</div>
					<div className='flex justify-center gap-4'>
						<Link href={`/courses/${courseId}/learn`}>
							<Button className='w-full sm:w-auto flex items-center justify-center'>Start Course</Button>
						</Link>
						<Link href='/courses'>
							<Button variant='outline' className='w-full sm:w-auto'>
								Browse More Courses
							</Button>
						</Link>
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
export default CourseSuccessPage;
