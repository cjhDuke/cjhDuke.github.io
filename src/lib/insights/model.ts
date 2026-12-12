export type Article = {
	slug: string;
	title: string;
	href: string;
	category: string;
	tags: string[];
	date: string;
	links: string[];
};

export function resolveLinks(
	hrefs: string[],
	source: Article,
	site: URL,
	index: Map<string, string>,
) {
	const links = new Set<string>();
	for (const href of hrefs) {
		try {
			const destination = new URL(href, new URL(source.href, site));
			if (destination.origin !== site.origin) continue;
			const slug = index.get(
				decodeURIComponent(destination.pathname).replace(/\/$/, ""),
			);
			if (slug && slug !== source.slug) links.add(slug);
		} catch {}
	}
	return [...links];
}
