import assert from "node:assert/strict";
import test from "node:test";
import { resolveLinks } from "../src/lib/insights/model.ts";
import {
	loadHistory,
	readingKey,
	saveHistory,
	track,
} from "../src/lib/insights/reading.ts";
import { rehypeArticleLinks } from "../src/plugins/rehype-article-links.mjs";

test("站内引用按公开路径解析，忽略代码、外链、自引和重复目标", () => {
	const file = { data: { astro: { frontmatter: {} } } };
	const links = [
		"../b/?q=1",
		"/blog/posts/b#title",
		"/blog/posts/%E4%B8%AD/",
		"#here",
		"https://external.test/blog/posts/b/",
		"../draft/",
		"../%/",
	];
	const tree = {
		type: "root",
		children: links.map((href) => ({
			type: "element",
			tagName: "a",
			properties: { href },
			children: [],
		})),
	};
	tree.children.push({
		type: "element",
		tagName: "code",
		properties: {},
		children: [{ type: "text", value: "[link](../test/)" }],
	});
	rehypeArticleLinks()(tree, file);
	const index = new Map(
		["a", "b", "中", "test"].map((slug) => [`/blog/posts/${slug}`, slug]),
	);
	const result = resolveLinks(
		file.data.astro.frontmatter.articleLinks,
		{ slug: "a", href: "/blog/posts/a/" },
		new URL("https://example.test/blog/"),
		index,
	);
	assert.deepEqual(result, ["b", "中"]);
});

test("阅读记录需开启，重访不重复，暂停和不可识别的存档不会被写入", (context) => {
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	const values = new Map();
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: {
			getItem: (key) => values.get(key) ?? null,
			setItem: (key, value) => values.set(key, value),
		},
	});
	context.after(() => {
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});
	track("a", true);
	assert.equal(values.size, 0);
	saveHistory({ enabled: true, items: [] });
	track("a", false);
	track("a", true);
	track("b", false);
	track("a", false);
	assert.deepEqual(
		loadHistory().items.map(({ slug, read }) => [slug, read]),
		[
			["a", true],
			["b", false],
		],
	);
	saveHistory({ ...loadHistory(), enabled: false });
	track("other", false);
	assert.equal(loadHistory().items.length, 2);
	for (const raw of [
		"corrupt",
		'{"schemaVersion":2,"data":{"enabled":true,"items":[]}}',
	]) {
		values.set(readingKey, raw);
		track("b", true);
		assert.equal(loadHistory(), null);
		assert.equal(values.get(readingKey), raw);
	}
});
