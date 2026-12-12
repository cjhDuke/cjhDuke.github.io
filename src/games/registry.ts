export interface GameRegistration {
	id: string;
	title: string;
	hint: string;
	load(): Promise<{ mount(root: HTMLElement): () => void }>;
}

export const games: GameRegistration[] = [
	{
		id: "hanoi",
		title: "汉诺塔",
		hint: "用最少的步数搬塔",
		load: () => import("./hanoi"),
	},
	{
		id: "merge",
		title: "云朵工坊",
		hint: "合成一朵彩虹云",
		load: () => import("./merge"),
	},
	{
		id: "snake",
		title: "星轨长蛇",
		hint: "追逐十五颗星光",
		load: () => import("./snake"),
	},
	{
		id: "mines",
		title: "云海探险",
		hint: "避开风暴，穿越云海",
		load: () => import("./mines"),
	},
];

export function challenge(date = new Date()) {
	const day =
		Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
	const size = 3 + (day % 3);
	return { day, size, goal: 2 ** size - 1 };
}
