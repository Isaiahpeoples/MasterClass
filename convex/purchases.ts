import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireOwnedUser } from "./lib/auth";
import { clearPurchasesForUserRecord, recordPurchaseRecord } from "./lib/writes";

export const recordPurchase = internalMutation({
	args: {
		userId: v.id("users"),
		courseId: v.id("courses"),
		amount: v.number(),
		stripePurchaseId: v.string(),
	},
	handler: async (ctx, args) => {
		return await recordPurchaseRecord(ctx, args);
	},
});

export const getPurchase = query({
	args: {
		userId: v.id("users"),
		courseId: v.id("courses"),
	},
	handler: async (ctx, args) => {
		await requireOwnedUser(ctx, args.userId);

		return await ctx.db
			.query("purchases")
			.withIndex("by_userId_and_courseId", (q) => q.eq("userId", args.userId).eq("courseId", args.courseId))
			.unique();
	},
});

export const clearPurchasesForUser = internalMutation({
	args: { userId: v.id("users") },
	handler: async (ctx, args) => {
		return await clearPurchasesForUserRecord(ctx, args.userId);
	},
});
