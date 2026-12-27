export const DEMO_USER_EMAIL =
	process.env.NEXT_PUBLIC_DEMO_USER_EMAIL || process.env.DEMO_USER_EMAIL || "demo@masterclass.dev";

export const DEMO_USER_NAME = "Demo User";

export function isDemoEmail(email?: string | null) {
	return email?.trim().toLowerCase() === DEMO_USER_EMAIL.toLowerCase();
}

export function isValidEmail(email: string) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
