import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getSortedPosts } from "@utils/content-utils";
import { formatDateToYYYYMMDD } from "@utils/date-utils";
import { getPostUrlBySlug } from "@utils/url-utils";
import { type Article, resolveLinks } from "./model";

export async function getArticles(site: URL) {
	const posts = await getSortedPosts();
	const unique = new Map(
		posts.filter((post) => !post.data.draft).map((post) => [post.slug, post]),
	);
	const articles: Article[] = [...unique.values()].map(({ slug, data }) => ({
		slug,
		title: data.title,
		href: getPostUrlBySlug(slug),
		category: data.category?.trim() || i18n(I18nKey.uncategorized),
		tags: [...new Set(data.tags.map((tag) => tag.trim()).filter(Boolean))],
		date: formatDateToYYYYMMDD(data.published),
		links: [],
	}));
	const index = new Map(
		articles.map((item) => [
			decodeURIComponent(new URL(item.href, site).pathname).replace(/\/$/, ""),
			item.slug,
		]),
	);
	await Promise.all(
		articles.map(async (item) => {
			const post = unique.get(item.slug);
			if (!post) return;
			const { remarkPluginFrontmatter } = await post.render();
			item.links = resolveLinks(
				remarkPluginFrontmatter.articleLinks ?? [],
				item,
				site,
				index,
			);
		}),
	);
	return articles;
}
