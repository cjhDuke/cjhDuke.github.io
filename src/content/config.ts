import { defineCollection, z } from "astro:content";

const postsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		published: z.coerce.date(),
		updated: z.coerce.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});
const specCollection = defineCollection({
	schema: z.object({}),
});
const moments = defineCollection({
	schema: z.object({
		summary: z.string().trim().min(1),
		published: z.coerce.date(),
		tags: z.array(z.string()).default([]),
		mood: z.string().optional(),
		draft: z.boolean().default(false),
	}),
});
export const collections = {
	moments,
	posts: postsCollection,
	spec: specCollection,
};
