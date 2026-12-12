import { visit } from "unist-util-visit";

export function rehypeArticleLinks() {
	return (tree, file) => {
		const links = new Set();
		visit(tree, "element", (node) => {
			if (node.tagName === "a" && typeof node.properties?.href === "string")
				links.add(node.properties.href);
		});
		file.data.astro.frontmatter.articleLinks = [...links];
	};
}
