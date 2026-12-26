import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";

export const getCourses = query({
	args: {},
	handler: async (ctx) => {
		const courses = await ctx.db.query("courses").collect();
		return courses;
	},
});

export const getCourseById = query({
	args: { courseId: v.id("courses") },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.courseId);
	},
});

export const seedCourses = internalMutation({
	args: {
		courses: v.array(
			v.object({
				title: v.string(),
				description: v.string(),
				imageUrl: v.string(),
				price: v.number(),
			})
		),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db.query("courses").collect();
		if (existing.length > 0) {
			return { inserted: 0, skipped: true };
		}

		for (const course of args.courses) {
			await ctx.db.insert("courses", course);
		}

		return { inserted: args.courses.length, skipped: false };
	},
});

export const updateCourseImages = internalMutation({
	args: {
		images: v.array(
			v.object({
				title: v.string(),
				imageUrl: v.string(),
			})
		),
	},
	handler: async (ctx, args) => {
		const courses = await ctx.db.query("courses").collect();
		let updated = 0;

		for (const image of args.images) {
			const course = courses.find((item) => item.title === image.title);
			if (!course) continue;
			await ctx.db.patch(course._id, { imageUrl: image.imageUrl });
			updated += 1;
		}

		return { updated };
	},
});
