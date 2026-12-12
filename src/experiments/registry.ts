export interface ExperimentRegistration {
	id: string;
	title: string;
	post: string;
	question: string;
	load(): Promise<{ mount(root: HTMLElement): () => void }>;
}
export const experiments: ExperimentRegistration[] = [
	{
		id: "raster",
		title: "三角形光栅化",
		post: "rasterization",
		question: "一条斜边穿过像素，该涂多深的颜色？",
		load: () => import("./raster"),
	},
	{
		id: "ray",
		title: "光线追踪",
		post: "raytracing",
		question: "移动小球，看看光线下一次会落在哪里。",
		load: () => import("./ray"),
	},
	{
		id: "bezier",
		title: "贝塞尔曲线",
		post: "geometry",
		question: "只用四个点，怎样画出一条平滑的曲线？",
		load: () => import("./bezier"),
	},
];
