"use client";

import { useEffect, useState } from "react";
import {
	readConfirmationEmailStatus,
	type ConfirmationEmailStatus,
} from "@/lib/confirmationEmailClient";

const ConfirmationEmailNotice = () => {
	const [status, setStatus] = useState<ConfirmationEmailStatus | null>(null);

	useEffect(() => {
		setStatus(readConfirmationEmailStatus());
	}, []);

	if (!status) return null;

	if (status.sent && status.email) {
		return (
			<p className='text-sm text-muted-foreground'>
				A confirmation email was sent to <span className='font-medium text-foreground'>{status.email}</span>.
			</p>
		);
	}

	if (status.skipped) {
		return (
			<p className='text-sm text-muted-foreground'>
				No confirmation email was sent. Enter your email next time if you want a copy.
			</p>
		);
	}

	return (
		<p className='text-sm text-muted-foreground'>
			No confirmation email was sent{status.error ? `: ${status.error}` : "."}
		</p>
	);
};

export default ConfirmationEmailNotice;
