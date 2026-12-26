import { internalMutation, internalQuery, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { getIdentityUser, requireOwnedUser } from "./lib/auth";
import { createUserRecord } from "./lib/writes";

export const createUser = internalMutation({
	args: {
		email: v.string(),
		name: v.string(),
		clerkId: v.string(),
		stripeCustomerId: v.string(),
	},
	handler: async (ctx, args) => {
		return await createUserRecord(ctx, args);
	},
});

export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => {
		return await getIdentityUser(ctx);
	},
});

export const getUserByClerkId = internalQuery({
	args: { clerkId: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
			.unique();
	},
});

export const getUserByStripeCustomerId = internalQuery({
	args: { stripeCustomerId: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query("users")
			.withIndex("by_stripeCustomerId", (q) => q.eq("stripeCustomerId", args.stripeCustomerId))
			.unique();
	},
});

export const getUserAccess = query({
	args: { userId: v.id("users"), courseId: v.id("courses") },
	handler: async (ctx, args) => {
		const user = await requireOwnedUser(ctx, args.userId);

		if (user.currentSubscriptionId) {
			const subscription = await ctx.db.get(user.currentSubscriptionId);
			if (subscription && subscription.status === "active") {
				return { hasAccess: true, accessType: "subscription" };
			}
		}

		const purchase = await ctx.db
			.query("purchases")
			.withIndex("by_userId_and_courseId", (q) => q.eq("userId", args.userId).eq("courseId", args.courseId))
			.unique();

		if (purchase) {
			return { hasAccess: true, accessType: "course" };
		}

		return { hasAccess: false };
	},
});

export const getCurrentUserOrThrow = query({
	args: {},
	handler: async (ctx) => {
		const user = await getIdentityUser(ctx);
		if (!user) {
			throw new ConvexError("User not found");
		}
		return user;
	},
});
