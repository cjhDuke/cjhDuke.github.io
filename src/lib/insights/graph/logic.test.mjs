import assert from "node:assert/strict";
import test from "node:test";
import {
	buildEdges,
	clipToNode,
	filterArticles,
	layoutGraph,
	relationReasons,
} from "./logic.ts";

const articles = [
	{
		slug: "a",
		title: "Alpha note",
		href: "/a/",
		category: "研究",
		tags: ["astro", "图谱"],
		date: "2026-01-03",
		links: ["b"],
	},
	{
		slug: "b",
		title: "Beta note",
		href: "/b/",
		category: "研究",
		tags: ["图谱"],
		date: "2026-01-02",
		links: [],
	},
	{
		slug: "c",
		title: "Gamma note",
		href: "/c/",
		category: "随笔",
		tags: ["生活"],
		date: "2026-01-01",
		links: [],
	},
];

test("只为直接引用和共同标签建立边", () => {
	assert.deepEqual(
		buildEdges(articles).map((edge) => edge.type),
		["引用", "共同标签"],
	);
	assert.equal(
		buildEdges(articles).some((edge) => edge.from === "a" && edge.to === "c"),
		false,
	);
});

test("分类和标签筛选只返回匹配文章", () => {
	assert.deepEqual(filterArticles(articles, "圖", "全部分类"), []);
	assert.deepEqual(
		filterArticles(articles, "图谱", "研究").map((article) => article.slug),
		["a", "b"],
	);
	assert.deepEqual(
		filterArticles(articles, "alpha", "研究").map((article) => article.slug),
		["a"],
	);
});

test("布局为每篇文章提供唯一位置，关系理由能解释共同点", () => {
	const nodes = layoutGraph(articles).nodes;
	assert.equal(
		new Set(nodes.map(({ x, y }) => `${x},${y}`)).size,
		articles.length,
	);
	assert.deepEqual(relationReasons(articles[0], articles[1]), [
		"这篇笔记引用了它",
		"共同标签：图谱",
	]);
});

test("单篇文章仍能生成一个可布局节点", () => {
	assert.equal(layoutGraph([articles[0]]).nodes.length, 1);
	assert.equal(buildEdges([articles[0]]).length, 0);
});

test("分类按全宽区块顺序排列，三篇以上文章错列且不相交", () => {
	const group = Array.from({ length: 7 }, (_, index) => ({
		...articles[0],
		slug: `group-${index}`,
		category: "密集分类",
	}));
	const other = { ...articles[1], category: "另一分类" };
	const graph = layoutGraph([...group, other]);
	assert.equal(graph.categories.length, 2);
	assert.ok(
		graph.categories[1].y >= graph.categories[0].y + graph.categories[0].height,
	);
	const nodes = graph.nodes.filter((node) => node.category === "密集分类");
	for (let left = 0; left < nodes.length; left += 1) {
		for (let right = left + 1; right < nodes.length; right += 1) {
			const horizontalGap = Math.abs(nodes[left].x - nodes[right].x);
			const verticalGap = Math.abs(nodes[left].y - nodes[right].y);
			assert.ok(
				horizontalGap >= 132 || verticalGap >= 44,
				"node rectangles do not overlap",
			);
		}
	}
	assert.ok(graph.height < 500);
});

test("连接端点落在节点矩形外缘", () => {
	assert.deepEqual(clipToNode({ x: 0, y: 0 }, { x: 100, y: 0 }), {
		x: 66,
		y: 0,
	});
	assert.deepEqual(clipToNode({ x: 0, y: 0 }, { x: 0, y: 100 }), {
		x: 0,
		y: 22,
	});
	assert.deepEqual(clipToNode({ x: 0, y: 0 }, { x: 100, y: 100 }), {
		x: 22,
		y: 22,
	});
});
