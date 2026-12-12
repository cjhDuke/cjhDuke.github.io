import type { ImageMetadata } from "astro";
import article from "../../../docs/verification/p2/article.jpg";
import articles from "../../../docs/verification/p2/articles.jpg";
import dawn from "../../../docs/verification/p2/dawn.jpg";
import day from "../../../docs/verification/p2/day.jpg";
import dusk from "../../../docs/verification/p2/dusk.jpg";
import menu from "../../../docs/verification/p2/menu.jpg";
import mobile from "../../../docs/verification/p2/mobile.jpg";
import mobileNight from "../../../docs/verification/p2/mobile-night.jpg";
import night from "../../../docs/verification/p2/night.jpg";
import settings from "../../../docs/verification/p2/settings.jpg";
import avatar from "../../assets/images/avatar.png";

export interface GalleryItem {
	title: string;
	description: string;
	category: string;
	image: ImageMetadata | string;
}

export const galleryItems: GalleryItem[] = [
	{
		title: "站点横幅",
		description: "云海上方的浮岛和晶石",
		category: "站点素材",
		image: "/images/banner.jpg",
	},
	{
		title: "个人头像",
		description: "戴贝雷帽的蓝色小家伙",
		category: "站点素材",
		image: avatar,
	},
	{
		title: "清晨界面",
		description: "清晨场景记录",
		category: "主题场景",
		image: dawn,
	},
	{
		title: "白昼界面",
		description: "白昼场景记录",
		category: "主题场景",
		image: day,
	},
	{
		title: "黄昏界面",
		description: "黄昏场景记录",
		category: "主题场景",
		image: dusk,
	},
	{
		title: "星夜界面",
		description: "星夜场景记录",
		category: "主题场景",
		image: night,
	},
	{
		title: "文章列表",
		description: "桌面端文章下拉界面记录",
		category: "桌面界面",
		image: articles,
	},
	{
		title: "文章阅读",
		description: "桌面端文章页面记录",
		category: "桌面界面",
		image: article,
	},
	{
		title: "显示设置",
		description: "桌面端显示设置界面记录",
		category: "桌面界面",
		image: settings,
	},
	{
		title: "导航菜单",
		description: "移动端导航菜单记录",
		category: "移动界面",
		image: menu,
	},
	{
		title: "移动白昼",
		description: "移动端白昼界面记录",
		category: "移动界面",
		image: mobile,
	},
	{
		title: "移动星夜",
		description: "移动端星夜界面记录",
		category: "移动界面",
		image: mobileNight,
	},
];
