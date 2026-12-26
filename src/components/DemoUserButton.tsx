"use client";

import { useSignIn } from "@clerk/nextjs";
import { Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";

type DemoUserButtonProps = {
	className?: string;
	size?: "default" | "sm" | "lg";
	variant?: "default" | "outline" | "secondary";
	redirectTo?: string;
};

const DemoUserButton = ({
	className,
	size = "sm",
	variant = "secondary",
	redirectTo = "/pro",
}: DemoUserButtonProps) => {
	const { isLoaded, signIn, setActive } = useSignIn();
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const handleDemoLogin = async () => {
		if (!isLoaded) return;

		setIsLoading(true);
		try {
			const response = await fetch("/api/demo-login", { method: "POST" });
			const data = await response.json();

			if (!response.ok || !data.ticket) {
				throw new Error(data.error || "Unable to start the demo session.");
			}

			const result = await signIn.create({
				strategy: "ticket",
				ticket: data.ticket,
			});

			if (result.status !== "complete" || !result.createdSessionId) {
				throw new Error("Demo sign-in did not complete.");
			}

			await setActive({ session: result.createdSessionId });
			toast.success("Signed in as the demo user.");
			router.push(redirectTo);
			router.refresh();
		} catch (error: any) {
			toast.error(error.message || "Unable to start the demo session.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Button
			type='button'
			size={size}
			variant={variant}
			className={className}
			onClick={handleDemoLogin}
			disabled={!isLoaded || isLoading}
		>
			{isLoading ? <Loader2 className='size-4 animate-spin' /> : <Sparkles className='size-4' />}
			Demo User
		</Button>
	);
};

export default DemoUserButton;
