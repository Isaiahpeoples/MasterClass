export const CONFIRMATION_EMAIL_STORAGE_KEY = "masterclass-confirmation-email";

export type ConfirmationEmailStatus = {
	sent: boolean;
	skipped: boolean;
	email: string;
	error?: string;
};

export function saveConfirmationEmailStatus(status: ConfirmationEmailStatus) {
	sessionStorage.setItem(CONFIRMATION_EMAIL_STORAGE_KEY, JSON.stringify(status));
}

export function readConfirmationEmailStatus(): ConfirmationEmailStatus | null {
	const raw = sessionStorage.getItem(CONFIRMATION_EMAIL_STORAGE_KEY);
	if (!raw) return null;

	try {
		return JSON.parse(raw) as ConfirmationEmailStatus;
	} catch {
		return null;
	}
}

export async function requestConfirmationEmail(body: Record<string, unknown>) {
	const response = await fetch("/api/send-confirmation-email", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});

	const data = await response.json().catch(() => ({}));

	if (!response.ok) {
		const status: ConfirmationEmailStatus = {
			sent: false,
			skipped: false,
			email: "",
			error: data.error || "Failed to send confirmation email",
		};
		saveConfirmationEmailStatus(status);
		return status;
	}

	const status: ConfirmationEmailStatus = {
		sent: !data.skipped,
		skipped: Boolean(data.skipped),
		email: typeof data.email === "string" ? data.email : "",
	};
	saveConfirmationEmailStatus(status);
	return status;
}
