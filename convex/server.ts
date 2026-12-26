import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assertServerSecret } from "./lib/serverSecret";
import {
	clearPurchasesForUserRecord,
	clearUserSubscriptionRecord,
	createUserRecord,
	recordPurchaseRecord,
	removeSubscriptionRecord,
	upsertSubscriptionRecord,
} from "./lib/writes";

export const getUserByClerkId = query({
	args: { clerkId: v.string(), serverSecret: v.string() },
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
			.unique();
	},
});

export const getUserByStripeCustomerId = query({
	args: { stripeCustomerId: v.string(), serverSecret: v.string() },
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await ctx.db
			.query("users")
			.withIndex("by_stripeCustomerId", (q) => q.eq("stripeCustomerId", args.stripeCustomerId))
			.unique();
	},
});

export const createUser = mutation({
	args: {
		email: v.string(),
		name: v.string(),
		clerkId: v.string(),
		stripeCustomerId: v.string(),
		serverSecret: v.string(),
	},
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await createUserRecord(ctx, {
			email: args.email,
			name: args.name,
			clerkId: args.clerkId,
			stripeCustomerId: args.stripeCustomerId,
		});
	},
});

export const recordPurchase = mutation({
	args: {
		userId: v.id("users"),
		courseId: v.id("courses"),
		amount: v.number(),
		stripePurchaseId: v.string(),
		serverSecret: v.string(),
	},
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await recordPurchaseRecord(ctx, {
			userId: args.userId,
			courseId: args.courseId,
			amount: args.amount,
			stripePurchaseId: args.stripePurchaseId,
		});
	},
});

export const upsertSubscription = mutation({
	args: {
		userId: v.id("users"),
		stripeSubscriptionId: v.string(),
		status: v.string(),
		planType: v.union(v.literal("month"), v.literal("year")),
		currentPeriodStart: v.number(),
		currentPeriodEnd: v.number(),
		cancelAtPeriodEnd: v.boolean(),
		serverSecret: v.string(),
	},
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await upsertSubscriptionRecord(ctx, {
			userId: args.userId,
			stripeSubscriptionId: args.stripeSubscriptionId,
			status: args.status,
			planType: args.planType,
			currentPeriodStart: args.currentPeriodStart,
			currentPeriodEnd: args.currentPeriodEnd,
			cancelAtPeriodEnd: args.cancelAtPeriodEnd,
		});
	},
});

export const removeSubscription = mutation({
	args: {
		stripeSubscriptionId: v.string(),
		serverSecret: v.string(),
	},
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await removeSubscriptionRecord(ctx, args.stripeSubscriptionId);
	},
});

export const clearUserSubscription = mutation({
	args: { userId: v.id("users"), serverSecret: v.string() },
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await clearUserSubscriptionRecord(ctx, args.userId);
	},
});

export const clearPurchasesForUser = mutation({
	args: { userId: v.id("users"), serverSecret: v.string() },
	handler: async (ctx, args) => {
		assertServerSecret(args.serverSecret);
		return await clearPurchasesForUserRecord(ctx, args.userId);
	},
});
