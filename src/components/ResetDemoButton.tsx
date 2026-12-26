"use client";

import { useAction } from "convex/react";
import { Loader2, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";

const ResetDemoButton = ({
	className,
	redirectTo = "/pro",
}: {
	className?: string;
	redirectTo?: string;
}) => {
	const router = useRouter();
	const resetDemoAccount = useAction(api.stripe.resetDemoAccount);
	const [isLoading, setIsLoading] = useState(false);

	const handleReset = async () => {
		const confirmed = window.confirm(
			"Reset the demo account? This removes the demo subscription and course enrollments so the features can be tested again."
		);
		if (!confirmed) return;

		setIsLoading(true);
		try {
			await resetDemoAccount({});
			toast.success("Demo account reset. You can test purchases again.");
			router.push(redirectTo);
			router.refresh();
		} catch (error: any) {
			toast.error(error.message || "Unable to reset the demo account.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Button type='button' variant='outline' className={className} onClick={handleReset} disabled={isLoading}>
			{isLoading ? <Loader2 className='size-4 animate-spin' /> : <RotateCcw className='size-4' />}
			Reset Demo
		</Button>
	);
};

export default ResetDemoButton;
