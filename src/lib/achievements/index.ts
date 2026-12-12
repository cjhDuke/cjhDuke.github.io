export interface Result {
	id: string;
	score: number;
	won: boolean;
	daily?: number;
}
interface RecordData {
	best: number;
	won: boolean;
	daily?: number;
}
const session = new Map<string, RecordData>();
const memoryOnly = new Set<string>();
const keyFor = (id: string) => `duke-blog:game:${id}`;

export function readRecord(id: string): RecordData | undefined {
	if (!memoryOnly.has(id)) {
		try {
			const raw = localStorage.getItem(keyFor(id));
			if (!raw) return;
			const { schemaVersion, data } = JSON.parse(raw);
			if (
				schemaVersion === 1 &&
				typeof data?.won === "boolean" &&
				Number.isSafeInteger(data.best) &&
				data.best >= 0 &&
				(data.daily === undefined || Number.isSafeInteger(data.daily))
			)
				return data;
		} catch {}
		memoryOnly.add(id);
	}
	return session.get(id);
}

export function record(result: Result) {
	const previous = readRecord(result.id);
	const data: RecordData = {
		best:
			previous === undefined
				? result.score
				: result.id === "hanoi"
					? Math.min(result.score, previous.best)
					: Math.max(result.score, previous.best),
		won: result.won || !!previous?.won,
		daily: result.daily ?? previous?.daily,
	};
	session.set(result.id, data);
	if (!memoryOnly.has(result.id)) {
		try {
			localStorage.setItem(
				keyFor(result.id),
				JSON.stringify({ schemaVersion: 1, data }),
			);
			return true;
		} catch {
			memoryOnly.add(result.id);
		}
	}
	return false;
}

export const badges = [
	{ id: "hanoi", title: "搬塔高手", hint: "完成汉诺塔" },
	{ id: "merge", title: "云端画师", hint: "合成彩虹云" },
	{ id: "snake", title: "摘星人", hint: "收集十五颗星" },
	{ id: "mines", title: "领航员", hint: "穿过云海" },
	{ id: "daily", title: "步步精准", hint: "以最少步数完成每日挑战" },
	{ id: "all", title: "全岛通行", hint: "通关四款游戏" },
];

export function unlocked(records: Map<string, RecordData | undefined>) {
	const earned = new Set<string>();
	for (const [id, data] of records) if (data?.won) earned.add(id);
	if (earned.size === 4) earned.add("all");
	if (records.get("hanoi")?.daily !== undefined) earned.add("daily");
	return earned;
}
