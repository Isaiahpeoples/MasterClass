import { ConvexError } from "convex/values";
import { MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export async function createUserRecord(
	ctx: MutationCtx,
	args: {
		email: string;
		name: string;
		clerkId: string;
		stripeCustomerId: string;
	}
) {
	const existingUser = await ctx.db
		.query("users")
		.withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
		.unique();

	if (existingUser) {
		return existingUser._id;
	}

	return await ctx.db.insert("users", args);
}

export async function recordPurchaseRecord(
	ctx: MutationCtx,
	args: {
		userId: Id<"users">;
		courseId: Id<"courses">;
		amount: number;
		stripePurchaseId: string;
	}
) {
	const existingPurchase = await ctx.db
		.query("purchases")
		.withIndex("by_userId_and_courseId", (q) => q.eq("userId", args.userId).eq("courseId", args.courseId))
		.unique();

	if (existingPurchase) {
		return existingPurchase._id;
	}

	return await ctx.db.insert("purchases", {
		...args,
		purchaseDate: Date.now(),
	});
}

export async function upsertSubscriptionRecord(
	ctx: MutationCtx,
	args: {
		userId: Id<"users">;
		stripeSubscriptionId: string;
		status: string;
		planType: "month" | "year";
		currentPeriodStart: number;
		currentPeriodEnd: number;
		cancelAtPeriodEnd: boolean;
	}
) {
	const existingSubscription = await ctx.db
		.query("subscriptions")
		.withIndex("by_stripeSubscriptionId", (q) => q.eq("stripeSubscriptionId", args.stripeSubscriptionId))
		.unique();

	if (existingSubscription) {
		await ctx.db.patch(existingSubscription._id, args);
	} else {
		const subscriptionId = await ctx.db.insert("subscriptions", args);
		await ctx.db.patch(args.userId, { currentSubscriptionId: subscriptionId });
	}

	return { success: true };
}

export async function removeSubscriptionRecord(ctx: MutationCtx, stripeSubscriptionId: string) {
	const subscription = await ctx.db
		.query("subscriptions")
		.withIndex("by_stripeSubscriptionId", (q) => q.eq("stripeSubscriptionId", stripeSubscriptionId))
		.unique();

	if (!subscription) {
		throw new ConvexError("Subscription not found");
	}

	const user = await ctx.db
		.query("users")
		.withIndex("by_currentSubscriptionId", (q) => q.eq("currentSubscriptionId", subscription._id))
		.unique();

	if (user) {
		await ctx.db.patch(user._id, { currentSubscriptionId: undefined });
	}

	await ctx.db.delete(subscription._id);
	return { success: true };
}

export async function clearUserSubscriptionRecord(ctx: MutationCtx, userId: Id<"users">) {
	const user = await ctx.db.get(userId);
	if (!user?.currentSubscriptionId) {
		return { success: true };
	}

	const subscription = await ctx.db.get(user.currentSubscriptionId);
	await ctx.db.patch(user._id, { currentSubscriptionId: undefined });

	if (subscription) {
		await ctx.db.delete(subscription._id);
	}

	return { success: true };
}

export async function clearPurchasesForUserRecord(ctx: MutationCtx, userId: Id<"users">) {
	const purchases = await ctx.db
		.query("purchases")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.collect();

	for (const purchase of purchases) {
		await ctx.db.delete(purchase._id);
	}

	return { cleared: purchases.length };
}
