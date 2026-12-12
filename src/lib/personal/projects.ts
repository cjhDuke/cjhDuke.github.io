import type { ImageMetadata } from "astro";

import markdownCover from "../../../docs/verification/p2/article.jpg";
import blogCover from "../../../docs/verification/p2/articles.jpg";
import skyCover from "../../../docs/verification/p2/day.jpg";
import { url } from "../../utils/url-utils";

export interface PersonalProject {
	slug: string;
	title: string;
	description: string;
	direction: string;
	stack: string[];
	status: string;
	cover: ImageMetadata;
	date?: string;
	github?: string;
	demo?: string;
	video?: string;
	notes?: { label: string; href: string }[];
	logs?: { label: string; href: string }[];
}

export const personalProjects: PersonalProject[] = [
	{
		slug: "blog",
		title: "个人博客与学习笔记",
		description:
			"基于 Astro 与 Fuwari 搭建的个人站点，持续整理算法、数学与计算机图形学学习笔记。",
		direction: "个人站点",
		stack: ["Astro", "TypeScript", "Markdown"],
		status: "持续维护",
		cover: blogCover,
		date: "2026-12-12",
		github: "https://github.com/cjhDuke/cjhDuke.github.io",
		demo: url("/archive/"),
		notes: [
			{ label: "光线追踪", href: url("/posts/raytracing/") },
			{ label: "几何处理", href: url("/posts/geometry/") },
		],
	},
	{
		slug: "sky-system",
		title: "天空系统",
		description:
			"博客首页横幅中的本地天空场景模块，包含时段主题、星空、浮岛与轻量视差效果。",
		direction: "图形学",
		stack: ["Astro", "TypeScript", "Canvas", "CSS"],
		status: "站内模块",
		cover: skyCover,
		demo: url("/"),
		logs: [{ label: "改版动态", href: url("/moments/#sky") }],
	},
	{
		slug: "markdown-extensions",
		title: "Markdown 内容扩展",
		description:
			"为站内文章处理自定义高亮、阅读信息与富媒体路径等 Markdown 内容扩展。",
		direction: "开发工具",
		stack: ["Remark", "Rehype", "Markdown"],
		status: "站内模块",
		cover: markdownCover,
		demo: url("/posts/raytracing/"),
		logs: [{ label: "本站技术栈", href: url("/site/") }],
	},
];

export const projectDirections = [
	"全部",
	...new Set(personalProjects.map((project) => project.direction)),
];
