export const scenes = ["dawn", "day", "dusk", "night"] as const;
export type Scene = (typeof scenes)[number];
export type IslandState = {
	visible: boolean;
	pats: number;
	skies: Scene[];
	starlight: boolean;
};
export const islandKey = "duke-blog:island";
const initial = (): IslandState => ({
	visible: true,
	pats: 0,
	skies: [],
	starlight: false,
});
let memory: IslandState | undefined;
export function getIsland(): IslandState {
	if (memory) return memory;
	if (typeof window === "undefined") return initial();
	try {
		const raw = localStorage.getItem(islandKey);
		if (raw === null) return initial();
		const { schemaVersion, data } = JSON.parse(raw);
		if (
			schemaVersion === 1 &&
			typeof data?.visible === "boolean" &&
			typeof data.starlight === "boolean" &&
			Number.isInteger(data.pats) &&
			data.pats >= 0 &&
			data.pats <= 3 &&
			Array.isArray(data.skies) &&
			data.skies.every((s: Scene) => scenes.includes(s))
		)
			return { ...data, skies: [...new Set<Scene>(data.skies)] };
	} catch {}
	memory = initial();
	return memory;
}
export const temporary = () => memory !== undefined;
export const discoveries = (state: IslandState) => [
	state.pats >= 3,
	state.skies.length === 4,
	state.starlight,
];
type Action =
	| { type: "visible"; value: boolean }
	| { type: "pat" }
	| { type: "sky"; scene: Scene }
	| { type: "star" };
export function reduceIsland(state: IslandState, action: Action): IslandState {
	switch (action.type) {
		case "visible":
			return { ...state, visible: action.value };
		case "sky":
			return state.skies.includes(action.scene)
				? state
				: { ...state, skies: [...state.skies, action.scene] };
		case "pat":
			return { ...state, pats: Math.min(3, state.pats + 1) };
		case "star":
			return { ...state, starlight: true };
	}
}
export function updateIsland(action: Action) {
	const old = getIsland();
	const next = reduceIsland(old, action);
	if (JSON.stringify(old) === JSON.stringify(next)) return;
	if (!memory) {
		try {
			localStorage.setItem(
				islandKey,
				JSON.stringify({ schemaVersion: 1, data: next }),
			);
		} catch {
			memory = next;
		}
	} else memory = next;
	const before = discoveries(old);
	const unlocked = discoveries(next).findIndex(
		(flag, index) => flag && !before[index],
	);
	window.dispatchEvent(
		new CustomEvent("island:change", { detail: { unlocked } }),
	);
}
export const setFox = (value: boolean) =>
	updateIsland({ type: "visible", value });
