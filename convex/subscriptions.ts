import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireOwnedUser } from "./lib/auth";
import {
	clearUserSubscriptionRecord,
	removeSubscriptionRecord,
	upsertSubscriptionRecord,
} from "./lib/writes";

export const getUserSubscription = query({
	args: { userId: v.id("users") },
	handler: async (ctx, args) => {
		const user = await requireOwnedUser(ctx, args.userId);
		if (!user.currentSubscriptionId) return null;

		const subscription = await ctx.db.get(user.currentSubscriptionId);
		if (!subscription) return null;

		return subscription;
	},
});

export const upsertSubscription = internalMutation({
	args: {
		userId: v.id("users"),
		stripeSubscriptionId: v.string(),
		status: v.string(),
		planType: v.union(v.literal("month"), v.literal("year")),
		currentPeriodStart: v.number(),
		currentPeriodEnd: v.number(),
		cancelAtPeriodEnd: v.boolean(),
	},
	handler: async (ctx, args) => {
		return await upsertSubscriptionRecord(ctx, args);
	},
});

export const removeSubscription = internalMutation({
	args: {
		stripeSubscriptionId: v.string(),
	},
	handler: async (ctx, args) => {
		return await removeSubscriptionRecord(ctx, args.stripeSubscriptionId);
	},
});

export const clearUserSubscription = internalMutation({
	args: { userId: v.id("users") },
	handler: async (ctx, args) => {
		return await clearUserSubscriptionRecord(ctx, args.userId);
	},
});
