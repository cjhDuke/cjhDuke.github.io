import type { Article } from "../model";

export type GraphEdge = {
	from: string;
	to: string;
	type: "引用" | "共同标签";
	labels: string[];
};

export type GraphNode = Article & { x: number; y: number };
export type GraphCategory = {
	name: string;
	y: number;
	height: number;
	hue: number;
};
export type GraphLayout = {
	nodes: GraphNode[];
	categories: GraphCategory[];
	height: number;
};

export function clipToNode(
	from: { x: number; y: number },
	toward: { x: number; y: number },
) {
	const dx = toward.x - from.x;
	const dy = toward.y - from.y;
	const scale = Math.min(
		66 / Math.max(Math.abs(dx), 0.001),
		22 / Math.max(Math.abs(dy), 0.001),
	);
	return { x: from.x + dx * scale, y: from.y + dy * scale };
}

export function buildEdges(articles: Article[]): GraphEdge[] {
	const bySlug = new Map(articles.map((article) => [article.slug, article]));
	const edges: GraphEdge[] = [];
	for (const article of articles) {
		for (const slug of article.links) {
			if (slug !== article.slug && bySlug.has(slug)) {
				edges.push({ from: article.slug, to: slug, type: "引用", labels: [] });
			}
		}
	}
	for (let left = 0; left < articles.length; left += 1) {
		for (let right = left + 1; right < articles.length; right += 1) {
			const a = articles[left];
			const b = articles[right];
			const labels = a.tags.filter((tag) => b.tags.includes(tag));
			if (labels.length)
				edges.push({ from: a.slug, to: b.slug, type: "共同标签", labels });
		}
	}
	return edges;
}

export function layoutGraph(articles: Article[]): GraphLayout {
	const categories = [...new Set(articles.map((article) => article.category))];
	const nodes: GraphNode[] = [];
	const blocks: GraphCategory[] = [];
	let y = 12;
	for (const [categoryIndex, category] of categories.entries()) {
		const group = articles.filter((article) => article.category === category);
		const rows = Math.ceil(group.length / 2);
		const height = Math.max(88, 40 + rows * 74);
		blocks.push({
			name: category,
			y,
			height,
			hue: (categoryIndex * 67 + 205) % 360,
		});
		group.forEach((article, index) => {
			const row = Math.floor(index / 2);
			const pairIndex = index % 2;
			const offset = row % 2 === 0 ? -6 : 6;
			nodes.push({
				...article,
				x:
					index === group.length - 1 && pairIndex === 0
						? 180
						: (pairIndex === 0 ? 94 : 266) + offset,
				y: y + 63 + row * 74 + pairIndex * 12,
			});
		});
		y += height + 10;
	}
	return { nodes, categories: blocks, height: Math.max(112, y - 10 + 12) };
}

export function filterArticles(
	articles: Article[],
	query: string,
	category: string,
): Article[] {
	const needle = query.trim().toLocaleLowerCase();
	return articles.filter(
		(article) =>
			(category === "全部分类" || article.category === category) &&
			(!needle ||
				article.title.toLocaleLowerCase().includes(needle) ||
				article.tags.some((tag) => tag.toLocaleLowerCase().includes(needle))),
	);
}

export function relationReasons(article: Article, other: Article): string[] {
	const reasons: string[] = [];
	if (article.links.includes(other.slug)) reasons.push("这篇笔记引用了它");
	if (other.links.includes(article.slug)) reasons.push("它引用了这篇笔记");
	const tags = article.tags.filter((tag) => other.tags.includes(tag));
	if (tags.length) reasons.push(`共同标签：${tags.join("、")}`);
	return reasons;
}
