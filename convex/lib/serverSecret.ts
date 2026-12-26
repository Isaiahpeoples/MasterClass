import { ConvexError } from "convex/values";

export function assertServerSecret(secret: string) {
	const expected = process.env.CONVEX_SERVER_SECRET;
	if (!expected || secret !== expected) {
		throw new ConvexError("Unauthorized");
	}
}
