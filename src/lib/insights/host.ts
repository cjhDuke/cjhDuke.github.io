import { observeArticle } from "./reading";

class ReadingMarker extends HTMLElement {
	private stop?: () => void;
	connectedCallback() {
		this.stop = observeArticle(this);
	}
	disconnectedCallback() {
		this.stop?.();
		this.stop = undefined;
	}
}
class InsightView extends HTMLElement {
	private stop?: () => void;
	private generation = 0;
	async connectedCallback() {
		const generation = ++this.generation;
		try {
			const { mount } = await (this.dataset.view === "graph"
				? import("./graph")
				: import("./stats"));
			if (this.isConnected && this.generation === generation)
				this.stop = mount(this, JSON.parse(this.dataset.articles ?? "[]"));
		} catch {
			if (this.isConnected && this.generation === generation)
				this.textContent = "加载失败，请刷新页面重试。";
		}
	}
	disconnectedCallback() {
		this.generation++;
		this.stop?.();
		this.stop = undefined;
	}
}
if (!customElements.get("reading-marker"))
	customElements.define("reading-marker", ReadingMarker);
if (!customElements.get("insight-view"))
	customElements.define("insight-view", InsightView);
