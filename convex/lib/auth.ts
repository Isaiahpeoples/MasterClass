import { ConvexError } from "convex/values";
import { QueryCtx, MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

type AuthCtx = QueryCtx | MutationCtx;

export async function requireIdentity(ctx: AuthCtx) {
	const identity = await ctx.auth.getUserIdentity();
	if (!identity) {
		throw new ConvexError("Unauthorized");
	}
	return identity;
}

export async function getIdentityUser(ctx: AuthCtx) {
	const identity = await ctx.auth.getUserIdentity();
	if (!identity) return null;

	return await ctx.db
		.query("users")
		.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
		.unique();
}

export async function requireOwnedUser(ctx: AuthCtx, userId: Id<"users">) {
	const identity = await requireIdentity(ctx);
	const user = await ctx.db.get(userId);

	if (!user || user.clerkId !== identity.subject) {
		throw new ConvexError("Unauthorized");
	}

	return user;
}
