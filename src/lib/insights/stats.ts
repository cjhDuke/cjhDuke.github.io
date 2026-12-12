import type { Article } from "./model";
import { loadHistory, readingKey, saveHistory } from "./reading";

export function mount(root: HTMLElement, articles: Article[]) {
	const bySlug = new Map(articles.map((article) => [article.slug, article]));
	const abort = new AbortController();
	const { signal } = abort;
	const required = <T extends HTMLElement>(selector: string) => {
		const node = root.querySelector<T>(selector);
		if (!node) throw new Error(selector);
		return node;
	};
	const toggle = required<HTMLButtonElement>("[data-enable]");
	const clear = required<HTMLButtonElement>("[data-clear]");
	const confirm = required<HTMLDivElement>("[data-confirm]");
	const notice = required<HTMLParagraphElement>("[data-status]");
	const list = required<HTMLUListElement>("ul");
	const meter = required<HTMLProgressElement>("progress");
	const counts = required("[data-counts]");
	const timestamp = new Intl.DateTimeFormat("zh-CN", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
	function render() {
		const data = loadHistory();
		const items = (data?.items ?? []).filter((item) => bySlug.has(item.slug));
		const read = items.filter((item) => item.read).length;
		meter.max = Math.max(articles.length, 1);
		meter.value = read;
		counts.textContent = `浏览过 ${items.length} 篇 · 已读 ${read} / ${articles.length} 篇`;
		toggle.disabled = !data;
		toggle.textContent = data?.enabled ? "暂停记录" : "开启记录";
		clear.disabled = !data?.items.length;
		confirm.hidden = true;
		notice.textContent = !data
			? "无法访问或识别本地存档，已停止记录并保留原数据。"
			: data.enabled
				? "记录已开启，最近浏览的文章会显示在这里。"
				: data.items.length
					? "已暂停记录，之前的足迹仍保留在此浏览器。"
					: "尚未开启。开启后，从下次进入文章开始记录。";
		list.replaceChildren();
		for (const item of items.slice(0, 5)) {
			const article = bySlug.get(item.slug);
			if (!article) continue;
			const row = document.createElement("li");
			const link = document.createElement("a");
			const detail = document.createElement("small");
			link.href = article.href;
			link.textContent = article.title;
			detail.textContent =
				(item.read ? "已读" : "浏览过") +
				" · " +
				timestamp.format(item.visited);
			row.append(link, detail);
			list.append(row);
		}
	}
	toggle.addEventListener(
		"click",
		() => {
			const data = loadHistory();
			if (!data || !saveHistory({ ...data, enabled: !data.enabled })) {
				notice.textContent = "无法保存设置，请检查浏览器存储权限。";
				return;
			}
			render();
		},
		{ signal },
	);
	clear.addEventListener(
		"click",
		() => {
			confirm.hidden = false;
			required("[data-cancel]").focus();
		},
		{ signal },
	);
	required("[data-cancel]").addEventListener(
		"click",
		() => {
			confirm.hidden = true;
			clear.focus();
		},
		{ signal },
	);
	required("[data-erase]").addEventListener(
		"click",
		() => {
			const data = loadHistory();
			if (!data || !saveHistory({ ...data, items: [] })) {
				notice.textContent = "清空失败，原记录仍保留。";
				return;
			}
			render();
			toggle.focus();
		},
		{ signal },
	);
	window.addEventListener(
		"storage",
		(event) => {
			if (!event.key || event.key === readingKey) render();
		},
		{ signal },
	);
	render();
	return () => abort.abort();
}
