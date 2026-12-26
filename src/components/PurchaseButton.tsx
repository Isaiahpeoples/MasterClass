"use client";

import { useUser } from "@clerk/nextjs";
import { Id } from "../../convex/_generated/dataModel";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import { Loader2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { isDemoEmail } from "@/lib/demo";
import { useRouter } from "next/navigation";

const PurchaseButton = ({ courseId }: { courseId: Id<"courses"> }) => {
	const { user } = useUser();
	const router = useRouter();
	const userData = useQuery(api.users.getCurrentUser, user ? {} : "skip");
	const [isLoading, setIsLoading] = useState(false);
	const createCheckoutSession = useAction(api.stripe.createCheckoutSession);
	const completeDemoCoursePurchase = useAction(api.stripe.completeDemoCoursePurchase);
	const isDemoUser = isDemoEmail(user?.primaryEmailAddress?.emailAddress);

	const userAccess = useQuery(
		api.users.getUserAccess,
		userData
			? {
					userId: userData?._id,
					courseId,
				}
			: "skip"
	);

	const handlePurchase = async () => {
		if (!user) return toast.error("Please log in to purchase", { id: "login-error" });
		setIsLoading(true);
		try {
			if (isDemoUser) {
				const { successPath } = await completeDemoCoursePurchase({ courseId });
				router.push(successPath);
				return;
			}

			const { checkoutUrl } = await createCheckoutSession({
				courseId,
				origin: window.location.origin,
			});
			if (checkoutUrl) {
				window.location.href = checkoutUrl;
			} else {
				throw new Error("Failed to create checkout session");
			}
		} catch (error: any) {
			if (error.message.includes("Rate limit exceeded")) {
				toast.error("You've tried too many times. Please try again later.");
			} else {
				toast.error(error.message || "Something went wrong. Please try again later.");
			}
			console.log(error);
		} finally {
			setIsLoading(false);
		}
	};

	if (userAccess === undefined) {
		return (
			<Button variant='outline' disabled>
				<Loader2Icon className='mr-2 size-4 animate-spin' />
				Loading
			</Button>
		);
	}

	if (userAccess.hasAccess) {
		return (
			<Button variant='outline' disabled>
				Enrolled
			</Button>
		);
	}

	return (
		<Button variant='outline' onClick={handlePurchase} disabled={isLoading}>
			{isLoading ? (
				<>
					<Loader2Icon className='mr-2 size-4 animate-spin' />
					Processing...
				</>
			) : isDemoUser ? (
				"Demo Enroll"
			) : (
				"Enroll Now"
			)}
		</Button>
	);
};
export default PurchaseButton;
