export const islandIds = ["archive", "home", "play", "lab", "graph"] as const;
export type IslandId = (typeof islandIds)[number];

const visitsKey = "duke-blog:world";
const initial = (): IslandId[] => [];
let memory: IslandId[] | undefined;

const isIslandId = (value: unknown): value is IslandId =>
	islandIds.some((id) => id === value);

export function readVisits(): IslandId[] {
	if (memory) return [...memory];
	if (typeof window === "undefined") return initial();
	try {
		const raw = localStorage.getItem(visitsKey);
		if (raw === null) return initial();
		const parsed: unknown = JSON.parse(raw);
		if (
			typeof parsed === "object" &&
			parsed !== null &&
			"schemaVersion" in parsed &&
			parsed.schemaVersion === 1 &&
			"data" in parsed &&
			typeof parsed.data === "object" &&
			parsed.data !== null &&
			"visits" in parsed.data &&
			Array.isArray(parsed.data.visits) &&
			parsed.data.visits.every(isIslandId)
		) {
			return [...new Set(parsed.data.visits)];
		}
	} catch {}
	memory = initial();
	return [...memory];
}

export function visit(id: IslandId): IslandId[] {
	const old = readVisits();
	if (old.includes(id)) return old;
	const next = [...old, id];
	if (!memory) {
		try {
			localStorage.setItem(
				visitsKey,
				JSON.stringify({ schemaVersion: 1, data: { visits: next } }),
			);
		} catch {
			memory = next;
		}
	} else memory = next;
	return [...next];
}

export function temporaryVisits(): boolean {
	return memory !== undefined;
}
