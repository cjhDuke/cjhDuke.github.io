import { getCollection } from "astro:content";

export async function getMoments() {
	const entries = await getCollection("moments", ({ data }) => !data.draft);
	return entries.sort(
		(first, second) =>
			second.data.published.getTime() - first.data.published.getTime(),
	);
}

export const currentFocus = [
	{
		label: "学习",
		title: "GAMES101 · 计算机图形学",
		href: "/posts/raytracing/",
	},
	{ label: "开发", title: "浮空世界 · 博客交互与界面", href: "/projects/" },
	{ label: "关注", title: "C++、算法与 Godot", href: "/about/" },
];

export interface Friend {
	name: string;
	url: string;
	description: string;
	avatar?: string;
}

export const friends: Friend[] = [];
