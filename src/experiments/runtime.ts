import { experiments } from "./registry";

export function start(host: HTMLElement) {
	const experiment = experiments.find(
		(item) => item.id === host.dataset.experiment,
	);
	const work = host.querySelector<HTMLElement>(".lab-work");
	const stage = host.querySelector<HTMLElement>(".lab-stage");
	const expand = host.querySelector<HTMLButtonElement>("[data-expand]");
	if (!experiment || !work || !stage || !expand)
		throw new Error("缺少实验容器");
	const abort = new AbortController();
	const { signal } = abort;
	let dispose: (() => void) | undefined;
	const sync = () => {
		const expanded =
			document.fullscreenElement === host ||
			host.classList.contains("expanded");
		expand.textContent = expanded ? "退出全屏" : "全屏";
		expand.setAttribute("aria-pressed", String(expanded));
	};
	expand.addEventListener(
		"click",
		async () => {
			if (document.fullscreenElement === host) await document.exitFullscreen();
			else if (host.classList.contains("expanded"))
				host.classList.remove("expanded");
			else {
				try {
					await host.requestFullscreen();
				} catch {
					host.classList.add("expanded");
				}
			}
			sync();
		},
		{ signal },
	);
	document.addEventListener("fullscreenchange", sync, { signal });
	document.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape") {
				host.classList.remove("expanded");
				sync();
			}
		},
		{ signal },
	);
	const tabs = Array.from(
		host.querySelectorAll<HTMLButtonElement>("[data-topic]"),
	);
	for (const tab of tabs)
		tab.addEventListener(
			"click",
			() => {
				for (const button of tabs)
					button.setAttribute("aria-pressed", String(button === tab));
				for (const panel of host.querySelectorAll<HTMLElement>("[data-panel]"))
					panel.hidden = panel.dataset.panel !== tab.dataset.topic;
			},
			{ signal },
		);
	experiment
		.load()
		.then((module) => {
			if (signal.aborted) return;
			stage.replaceChildren();
			dispose = module.mount(work);
		})
		.catch(() => {
			if (!signal.aborted) stage.textContent = "实验加载失败，请刷新页面重试。";
		});
	return () => {
		abort.abort();
		dispose?.();
	};
}
