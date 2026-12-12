import assert from "node:assert/strict";
import test from "node:test";
import { buildPublicationData } from "./data.ts";

const article = (slug, date, category, tags = []) => ({
	slug,
	title: slug,
	href: `/posts/${slug}/`,
	category,
	tags,
	date,
	links: [],
});

test("empty article set returns empty chart data", () => {
	assert.deepEqual(buildPublicationData([]), {
		startDate: null,
		endDate: null,
		heatmap: [],
		categories: [],
		tags: [],
		maxDailyCount: 0,
	});
});

test("builds a 365 day window and counts categories, tags, and daily intensity", () => {
	const data = buildPublicationData([
		article("new", "2026-12-12", "随笔", ["Astro", "前端"]),
		article("same-day", "2026-12-12", "随笔", ["Astro"]),
		article("old", "2025-12-13", "技术", ["前端"]),
		article("outside", "2025-12-12", "技术", ["过期"]),
	]);
	assert.equal(data.startDate, "2025-12-13");
	assert.equal(data.endDate, "2026-12-12");
	assert.equal(data.heatmap.length, 365);
	assert.deepEqual(data.heatmap.at(-1), {
		date: "2026-12-12",
		count: 2,
		level: 4,
	});
	assert.equal(data.heatmap[0].count, 1);
	assert.deepEqual(data.categories, [
		{ name: "技术", count: 2 },
		{ name: "随笔", count: 2 },
	]);
	assert.deepEqual(data.tags.slice(0, 2), [
		{ name: "前端", count: 2 },
		{ name: "Astro", count: 2 },
	]);
	assert.equal(
		data.tags.some(({ name }) => name === "过期"),
		true,
	);
});

test("limits tags to ten and sorts by usage count", () => {
	const articles = Array.from({ length: 12 }, (_, index) =>
		article(
			String(index),
			"2026-12-12",
			"分类",
			Array.from({ length: 12 - index }, () => `标签${index}`),
		),
	);
	const { tags } = buildPublicationData(articles);
	assert.equal(tags.length, 10);
	assert.equal(tags[0].name, "标签0");
	assert.equal(tags[0].count, 12);
});
