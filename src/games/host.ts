class ArcadeHost extends HTMLElement {
	private dispose?: () => void;
	private generation = 0;
	async connectedCallback() {
		const generation = ++this.generation;
		try {
			const { start } = await import("./runtime");
			if (this.isConnected && generation === this.generation)
				this.dispose = start(this);
		} catch {
			if (this.isConnected && generation === this.generation)
				this.textContent = "游乐场加载失败，请刷新重试。";
		}
	}
	disconnectedCallback() {
		this.generation++;
		this.dispose?.();
		this.dispose = undefined;
	}
}
if (!customElements.get("arcade-host"))
	customElements.define("arcade-host", ArcadeHost);
