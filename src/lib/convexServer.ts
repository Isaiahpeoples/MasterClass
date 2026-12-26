import { ConvexHttpClient } from "convex/browser";

export const convexServer = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function getConvexServerSecret() {
	const secret = process.env.CONVEX_SERVER_SECRET;
	if (!secret) {
		throw new Error("Missing CONVEX_SERVER_SECRET environment variable");
	}
	return secret;
}
