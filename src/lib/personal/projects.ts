import type { ImageMetadata } from "astro";

export interface PersonalProject {
	slug: string;
	title: string;
	description: string;
	direction: string;
	stack: string[];
	status: string;
	cover?: ImageMetadata;
	repoName?: string;
	language?: string;
	stars?: number;
	accentHue?: number;
	date?: string;
	github?: string;
	demo?: string;
	video?: string;
	notes?: { label: string; href: string }[];
	logs?: { label: string; href: string }[];
}

export const personalProjects: PersonalProject[] = [
	{
		slug: "qixi",
		title: "棋习 · 围棋与五子棋 AI 陪练",
		repoName: "cjhDuke/qixi",
		description:
			"Windows 离线围棋与五子棋 AI 陪练工具，支持本地人机对弈、复盘练习与轻量级界面交互。",
		direction: "桌面应用",
		stack: ["Python", "AI", "Windows", "Board Game"],
		status: "持续更新",
		language: "Python",
		stars: 1,
		accentHue: 215,
		date: "2026-12-12",
		github: "https://github.com/cjhDuke/qixi",
	},
	{
		slug: "aarpg-gesture",
		title: "AARPG-Gesture · 手势控制像素生存",
		repoName: "cjhDuke/AARPG-Gesture",
		description:
			"张掌走位、握拳控镖的 2D 像素生存游戏，结合 Godot 4 与 Python/OpenCV 传统图像处理实现实时手势操控。",
		direction: "游戏开发",
		stack: ["Godot 4", "GDScript", "Python", "OpenCV"],
		status: "开源发布",
		language: "GDScript",
		stars: 3,
		accentHue: 165,
		date: "2026-11-25",
		github: "https://github.com/cjhDuke/AARPG-Gesture",
	},
	{
		slug: "crunchyroll-bilingual-subs",
		title: "Crunchyroll 大模型双语字幕",
		repoName: "cjhDuke/crunchyroll-bilingual-subs",
		description:
			"基于 Manifest V3 的 Chrome 扩展，调用大模型将 Crunchyroll ASS 字幕实时翻译为中英双语，并支持失败自动回退谷歌机翻。",
		direction: "开发工具",
		stack: ["JavaScript", "Chrome MV3", "LLM", "ASS"],
		status: "开源发布",
		language: "JavaScript",
		stars: 0,
		accentHue: 38,
		date: "2026-11-28",
		github: "https://github.com/cjhDuke/crunchyroll-bilingual-subs",
	},
	{
		slug: "academic-management-system",
		title: "高校教务管理系统",
		repoName: "cjhDuke/academic-management-system",
		description:
			"数据库课程设计项目，基于 Qt 6.8.3 与 openGauss 构建，支持学生、教师与管理员三角色，涵盖成绩录入、学籍管理与课程统计。",
		direction: "桌面应用",
		stack: ["C++", "Qt 6", "openGauss", "SQL"],
		status: "已完结",
		language: "C++",
		stars: 0,
		accentHue: 255,
		date: "2026-07-13",
		github: "https://github.com/cjhDuke/academic-management-system",
	},
	{
		slug: "my-godot-game-aarpg",
		title: "2D 像素 ARPG 原型",
		repoName: "cjhDuke/my-godot-game-aarpg",
		description:
			"基于 Godot 开发的 2D 像素 ARPG 游戏原型，完整实现状态机控制、战斗判定、敌人追击、道具背包、NPC 交互与 JSON 存档系统。",
		direction: "游戏开发",
		stack: ["Godot", "GDScript", "FSM", "Pixel Art"],
		status: "开源发布",
		language: "GDScript",
		stars: 2,
		accentHue: 330,
		date: "2026-05-30",
		github: "https://github.com/cjhDuke/my-godot-game-aarpg",
	},
];

export const projectDirections = [
	"全部",
	...new Set(personalProjects.map((project) => project.direction)),
];
