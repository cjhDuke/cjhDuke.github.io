import type { Article } from "../model";
import "./style.css";
import {
	buildEdges,
	clipToNode,
	filterArticles,
	type GraphEdge,
	layoutGraph,
	relationReasons,
} from "./logic";

const svgNs = "http://www.w3.org/2000/svg";

function html<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className?: string,
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (className) node.className = className;
	return node;
}

function svgElement(tag: string): SVGElement {
	return document.createElementNS(svgNs, tag);
}

export function mount(root: HTMLElement, articles: Article[]): () => void {
	root.classList.add("knowledge-map");
	root.replaceChildren();
	let selected = articles[0]?.slug ?? "";
	let query = "";
	let category = "全部分类";
	let destroyed = false;

	const toolbar = html("div", "km-toolbar");
	const search = html("input", "km-search");
	search.type = "search";
	search.placeholder = "搜索标题或标签";
	search.setAttribute("aria-label", "搜索标题或标签");
	const select = html("select", "km-category");
	select.setAttribute("aria-label", "按分类筛选");
	for (const value of [
		"全部分类",
		...new Set(articles.map((article) => article.category)),
	]) {
		const option = html("option");
		option.value = value;
		option.textContent = value;
		select.append(option);
	}
	const reset = html("button", "km-reset");
	reset.type = "button";
	reset.textContent = "重置";
	toolbar.append(search, select, reset);

	const legend = html("div", "km-legend");
	legend.innerHTML =
		'<span><i class="km-key km-key-cite"></i>文章引用</span><span><i class="km-key km-key-tag"></i>共同标签</span><span class="km-legend-note">每块代表一个分类</span>';
	const layout = html("div", "km-layout");
	const graphFrame = html("div", "km-graph-frame");
	const svg = svgElement("svg") as SVGSVGElement;
	svg.classList.add("km-svg");
	svg.setAttribute("role", "group");
	svg.setAttribute("aria-label", "文章知识图谱，可用 Tab 和回车选择文章");
	const detail = html("aside", "km-detail");
	detail.setAttribute("aria-live", "polite");
	graphFrame.append(svg);
	layout.append(graphFrame, detail);
	const empty = html("div", "km-empty");
	root.append(toolbar, legend, layout, empty);

	const renderDetail = (visible: Article[], edges: GraphEdge[]) => {
		const article =
			visible.find((item) => item.slug === selected) ?? visible[0];
		if (!article) return;
		selected = article.slug;
		detail.replaceChildren();
		const categoryText = html("p", "km-detail-category");
		categoryText.textContent = article.category;
		const title = html("h2", "km-detail-title");
		const titleLink = html("a");
		titleLink.href = article.href;
		titleLink.textContent = article.title;
		title.append(titleLink);
		const open = html("a", "km-open-article");
		open.href = article.href;
		open.textContent = "打开文章 ↗";
		const date = html("p", "km-detail-date");
		date.textContent = article.date;
		const tags = html("div", "km-tags");
		for (const tag of article.tags) {
			const chip = html("span", "km-tag");
			chip.textContent = tag;
			tags.append(chip);
		}
		const heading = html("h3", "km-related-heading");
		heading.textContent = "相关笔记";
		const related = html("ul", "km-related");
		for (const other of visible.filter(
			(item) =>
				item.slug !== article.slug && relationReasons(article, item).length > 0,
		)) {
			const item = html("li");
			const anchor = html("a");
			anchor.href = other.href;
			anchor.textContent = other.title;
			const reason = html("p");
			reason.textContent = relationReasons(article, other).join(" · ");
			item.append(anchor, reason);
			related.append(item);
		}
		if (!related.childElementCount) {
			const note = html("p", "km-no-related");
			note.textContent = "暂无直接引用或共同标签的笔记。";
			related.append(note);
		}
		const count = html("p", "km-detail-count");
		count.textContent = `${edges.filter((edge) => edge.from === article.slug || edge.to === article.slug).length} 条关系`;
		detail.append(
			categoryText,
			title,
			open,
			date,
			tags,
			heading,
			related,
			count,
		);
	};

	const render = () => {
		if (destroyed) return;
		const visible = filterArticles(articles, query, category);
		if (visible.length && !visible.some((article) => article.slug === selected))
			selected = visible[0].slug;
		const graph = layoutGraph(visible);
		const edges = buildEdges(visible);
		const nodesBySlug = new Map(graph.nodes.map((node) => [node.slug, node]));
		const neighbors = new Set(
			edges
				.filter((edge) => edge.from === selected || edge.to === selected)
				.map((edge) => (edge.from === selected ? edge.to : edge.from)),
		);
		svg.setAttribute("viewBox", `0 0 360 ${graph.height}`);
		svg.replaceChildren();
		for (const block of graph.categories) {
			const partition = svgElement("rect");
			partition.setAttribute("x", "7");
			partition.setAttribute("y", String(block.y));
			partition.setAttribute("width", "346");
			partition.setAttribute("height", String(block.height));
			partition.setAttribute("rx", "16");
			partition.setAttribute("style", `--km-hue:${block.hue}`);
			partition.classList.add("km-cluster");
			const label = svgElement("text");
			label.setAttribute("x", "22");
			label.setAttribute("y", String(block.y + 24));
			label.classList.add("km-cluster-label");
			label.setAttribute("style", `--km-hue:${block.hue}`);
			label.textContent = block.name;
			svg.append(partition, label);
		}
		const defs = svgElement("defs");
		defs.innerHTML =
			'<marker id="km-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" class="km-arrow"/></marker>';
		svg.append(defs);
		for (const [edgeIndex, edge] of edges.entries()) {
			const from = nodesBySlug.get(edge.from);
			const to = nodesBySlug.get(edge.to);
			if (!from || !to) continue;
			const dx = to.x - from.x;
			const dy = to.y - from.y;
			const distance = Math.max(1, Math.hypot(dx, dy));
			const curve =
				((edgeIndex % 5) - 2) * 12 + (edge.type === "引用" ? -5 : 5);
			const control = {
				x: (from.x + to.x) / 2 - (dy / distance) * curve,
				y: (from.y + to.y) / 2 + (dx / distance) * curve,
			};
			const start = clipToNode(from, control);
			const end = clipToNode(to, control);
			const path = svgElement("path");
			path.setAttribute(
				"d",
				`M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
			);
			path.classList.add(edge.type === "引用" ? "km-edge-cite" : "km-edge-tag");
			if (edge.type === "引用")
				path.setAttribute("marker-end", "url(#km-arrow)");
			if (edge.from === selected || edge.to === selected)
				path.classList.add("is-active");
			else path.classList.add("is-dimmed");
			svg.append(path);
		}
		for (const node of graph.nodes) {
			const group = svgElement("g") as SVGGElement;
			group.classList.add("km-node");
			if (node.slug === selected) group.classList.add("is-selected");
			if (neighbors.has(node.slug)) group.classList.add("is-neighbor");
			group.setAttribute("transform", `translate(${node.x} ${node.y})`);
			group.setAttribute("tabindex", "0");
			group.setAttribute("role", "button");
			group.setAttribute("aria-label", `${node.title}，${node.category}`);
			group.dataset.slug = node.slug;
			const rect = svgElement("rect");
			rect.setAttribute("x", "-66");
			rect.setAttribute("y", "-22");
			rect.setAttribute("width", "132");
			rect.setAttribute("height", "44");
			rect.setAttribute("rx", "12");
			const text = svgElement("text");
			text.setAttribute("text-anchor", "middle");
			text.setAttribute("y", "4");
			text.textContent =
				node.title.length > 15 ? `${node.title.slice(0, 14)}…` : node.title;
			if (
				Array.from(node.title).reduce(
					(length, char) => length + (char.charCodeAt(0) > 255 ? 2 : 1),
					0,
				) > 18
			) {
				text.setAttribute("textLength", "116");
				text.setAttribute("lengthAdjust", "spacingAndGlyphs");
			}
			const title = svgElement("title");
			title.textContent = `${node.title} · ${node.category}`;
			group.append(rect, text, title);
			svg.append(group);
		}
		layout.hidden = visible.length === 0;
		empty.hidden = visible.length > 0;
		if (!visible.length) {
			empty.textContent =
				articles.length === 0
					? "暂时还没有可展示的笔记。"
					: "没有匹配的笔记，试试其他关键词或分类。";
			detail.replaceChildren();
			return;
		}
		renderDetail(visible, edges);
	};

	const focusSelected = () =>
		svg.querySelector<SVGGElement>(".km-node.is-selected")?.focus();
	const revealDetailOnPhone = () => {
		if (window.matchMedia("(max-width: 640px)").matches) {
			detail.scrollIntoView({
				behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
					? "auto"
					: "smooth",
				block: "start",
			});
		}
	};
	const onSearch = () => {
		query = search.value;
		render();
	};
	const onCategory = () => {
		category = select.value;
		render();
	};
	const onReset = () => {
		search.value = "";
		if (select.value !== "全部分类") {
			select.value = "全部分类";
			select.dispatchEvent(new Event("change", { bubbles: true }));
		}
		query = "";
		category = "全部分类";
		selected = articles[0]?.slug ?? "";
		render();
	};
	const onGraphClick = (event: Event) => {
		const target = (event.target as Element).closest<SVGGElement>(".km-node");
		if (target?.dataset.slug) {
			selected = target.dataset.slug;
			render();
			focusSelected();
			revealDetailOnPhone();
		}
	};
	const onGraphKey = (event: KeyboardEvent) => {
		if (event.key !== "Enter" && event.key !== " ") return;
		const target = (event.target as Element).closest<SVGGElement>(".km-node");
		if (target?.dataset.slug) {
			event.preventDefault();
			selected = target.dataset.slug;
			render();
			focusSelected();
			revealDetailOnPhone();
		}
	};
	search.addEventListener("input", onSearch);
	select.addEventListener("change", onCategory);
	reset.addEventListener("click", onReset);
	svg.addEventListener("click", onGraphClick);
	svg.addEventListener("keydown", onGraphKey);
	render();
	return () => {
		destroyed = true;
		search.removeEventListener("input", onSearch);
		select.removeEventListener("change", onCategory);
		reset.removeEventListener("click", onReset);
		svg.removeEventListener("click", onGraphClick);
		svg.removeEventListener("keydown", onGraphKey);
		root.replaceChildren();
		root.classList.remove("knowledge-map");
	};
}
