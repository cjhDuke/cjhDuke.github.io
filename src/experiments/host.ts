class ExperimentHost extends HTMLElement {
	private cleanup?: () => void;
	private version = 0;
	async connectedCallback() {
		const version = ++this.version;
		try {
			const { start } = await import("./runtime");
			if (this.isConnected && version === this.version)
				this.cleanup = start(this);
		} catch {
			if (this.isConnected && version === this.version)
				this.textContent = "实验加载失败，请刷新页面重试。";
		}
	}
	disconnectedCallback() {
		this.version++;
		this.cleanup?.();
		this.cleanup = undefined;
	}
}
if (!customElements.get("experiment-host"))
	customElements.define("experiment-host", ExperimentHost);
