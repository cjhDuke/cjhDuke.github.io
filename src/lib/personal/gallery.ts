import type { ImageMetadata } from "astro";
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
];
