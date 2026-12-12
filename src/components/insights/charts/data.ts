import type { Article } from "@/lib/insights/model";

export interface HeatmapDay {
	date: string;
	count: number;
	level: number;
}

export interface CountEntry {
	name: string;
	count: number;
}

export interface PublicationData {
	startDate: string | null;
	endDate: string | null;
	heatmap: HeatmapDay[];
	categories: CountEntry[];
	tags: CountEntry[];
	maxDailyCount: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 365;

function dateKey(timestamp: number): string {
	return new Date(timestamp).toISOString().slice(0, 10);
}

function countNames(names: string[]): CountEntry[] {
	const counts = new Map<string, number>();
	for (const name of names) {
		const normalized = name.trim();
		if (normalized) counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
	}
	return [...counts].map(([name, count]) => ({ name, count }));
}

export function buildPublicationData(articles: Article[]): PublicationData {
	if (articles.length === 0) {
		return {
			startDate: null,
			endDate: null,
			heatmap: [],
			categories: [],
			tags: [],
			maxDailyCount: 0,
		};
	}

	const end = Date.parse(`${articles[0].date}T00:00:00.000Z`);
	const start = end - (WINDOW_DAYS - 1) * DAY_MS;
	const daily = new Map<string, number>();
	const categoryNames: string[] = [];
	const tagNames: string[] = [];

	for (const article of articles) {
		const timestamp = Date.parse(`${article.date}T00:00:00.000Z`);
		if (timestamp >= start && timestamp <= end) {
			const key = dateKey(timestamp);
			daily.set(key, (daily.get(key) ?? 0) + 1);
		}
		categoryNames.push(article.category);
		tagNames.push(...article.tags);
	}

	const maxDailyCount = Math.max(0, ...daily.values());
	const heatmap = Array.from({ length: WINDOW_DAYS }, (_, index) => {
		const date = dateKey(start + index * DAY_MS);
		const count = daily.get(date) ?? 0;
		const level =
			count === 0 ? 0 : Math.min(4, Math.ceil((count / maxDailyCount) * 4));
		return { date, count, level };
	});

	const rank = (a: CountEntry, b: CountEntry) =>
		b.count - a.count || a.name.localeCompare(b.name, "zh-CN");
	return {
		startDate: dateKey(start),
		endDate: dateKey(end),
		heatmap,
		categories: countNames(categoryNames).sort(rank),
		tags: countNames(tagNames).sort(rank).slice(0, 10),
		maxDailyCount,
	};
}
