export type Footprint = { slug: string; visited: number; read: boolean };
export type HistoryData = { enabled: boolean; items: Footprint[] };
export const readingKey = "duke-blog:reading";
export function loadHistory(): HistoryData | null {
	try {
		const raw = localStorage.getItem(readingKey);
		if (raw === null) return { enabled: false, items: [] };
		const { schemaVersion, data } = JSON.parse(raw);
		if (
			schemaVersion !== 1 ||
			typeof data?.enabled !== "boolean" ||
			!Array.isArray(data.items)
		)
			return null;
		if (
			!data.items.every(
				(item: Footprint) =>
					typeof item?.slug === "string" &&
					Number.isSafeInteger(item.visited) &&
					item.visited > 0 &&
					item.visited <= 8640000000000000 &&
					typeof item.read === "boolean",
			)
		)
			return null;
		return data;
	} catch {
		return null;
	}
}
export function saveHistory(data: HistoryData) {
	try {
		localStorage.setItem(
			readingKey,
			JSON.stringify({ schemaVersion: 1, data }),
		);
		return true;
	} catch {
		return false;
	}
}
export function track(slug: string, read: boolean) {
	const history = loadHistory();
	if (!history?.enabled) return;
	const previous = history.items.find((item) => item.slug === slug);
	history.items = [
		{ slug, read: read || !!previous?.read, visited: Date.now() },
		...history.items.filter((item) => item.slug !== slug),
	].slice(0, 500);
	saveHistory(history);
}
export function observeArticle(marker: HTMLElement) {
	const slug = marker.dataset.slug;
	const body = marker.parentElement?.querySelector(".markdown-content");
	if (!slug || !body || !loadHistory()?.enabled) return;
	const abort = new AbortController();
	const { signal } = abort;
	let elapsed = 0;
	let since = performance.now();
	let active = false;
	let timer: number | undefined;
	let opened = false;
	function update() {
		if (!body || !slug) return;
		const now = performance.now();
		if (active) elapsed += now - since;
		since = now;
		clearTimeout(timer);
		const rect = body.getBoundingClientRect();
		active =
			document.visibilityState === "visible" &&
			rect.top < window.innerHeight &&
			rect.bottom > 0;
		if (!active) return;
		if (!opened) {
			track(slug, false);
			opened = true;
		}
		if (elapsed < 10000) {
			timer = window.setTimeout(update, Math.ceil(10000 - elapsed));
			return;
		}
		if (rect.bottom <= window.innerHeight + 8) {
			track(slug, true);
			abort.abort();
		}
	}
	const observer = new ResizeObserver(update);
	observer.observe(body);
	signal.addEventListener("abort", () => observer.disconnect(), { once: true });
	window.addEventListener("scroll", update, { signal, passive: true });
	window.addEventListener("resize", update, { signal });
	document.addEventListener("visibilitychange", update, { signal });
	update();
	return () => {
		abort.abort();
		clearTimeout(timer);
	};
}
