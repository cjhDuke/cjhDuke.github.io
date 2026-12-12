import {
	discoveries,
	getIsland,
	islandKey,
	type Scene,
	scenes,
	setFox,
	temporary,
	updateIsland,
} from "./state";
import type { TerminalAPI } from "./terminal";

const names = ["新朋友", "天空收藏家", "星光来信"];
const skyNames = { dawn: "清晨", day: "白昼", dusk: "黄昏", night: "星夜" };
function required<T extends HTMLElement>(parent: ParentNode, selector: string) {
	const element = parent.querySelector<T>(selector);
	if (!element) throw new Error(selector);
	return element;
}
function mount(host: HTMLElement) {
	const dock = required(host, ".fox-dock");
	const button = required<HTMLButtonElement>(host, ".fox-trigger");
	const panel = required(host, "#fox-panel");
	const speech = required(host, "[data-speech]");
	const book = required<HTMLDialogElement>(host, ".island-book");
	const dialog = required<HTMLDialogElement>(host, ".island-terminal");
	const toast = required(host, ".island-toast");
	const sky = document.getElementById("sky");
	const abort = new AbortController();
	const { signal } = abort;
	let timer = 0;
	let toastTimer = 0;
	let loading = false;
	let stopTerminal: (() => void) | undefined;
	let forced = false;
	const pages: TerminalAPI["pages"] = JSON.parse(host.dataset.pages ?? "[]");
	const posts: TerminalAPI["posts"] = (
		JSON.parse(
			document.querySelector<HTMLElement>("[data-random-posts]")?.dataset
				.randomPosts ?? "[]",
		) as { title: string; href: string }[]
	).map(({ title, href }) => ({ title, path: href }));
	const narrow = window.matchMedia("(max-width: 1100px)");
	const busy = () =>
		!!document.querySelector("arcade-host[data-game], experiment-host");
	function notify(text: string) {
		toast.textContent = text;
		toast.hidden = false;
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(() => {
			toast.hidden = true;
		}, 3200);
	}
	function collapse() {
		panel.hidden = true;
		button.setAttribute("aria-expanded", "false");
	}
	let visible = getIsland().visible;
	function updateDock() {
		dock.hidden =
			!visible ||
			(!forced &&
				narrow.matches &&
				(busy() ||
					!!document.querySelector("reading-marker") ||
					window.scrollY > 160));
		if (dock.hidden) collapse();
	}
	function sync() {
		const state = getIsland();
		visible = state.visible;
		updateDock();
		const badges = discoveries(state);
		required(book, "[data-count]").textContent =
			`已收集 ${badges.filter(Boolean).length} / 3`;
		book.querySelectorAll("li").forEach((item, index) => {
			item.classList.toggle("earned", badges[index]);
			required(item, "span").textContent = badges[index]
				? "已收集"
				: [`${state.pats}/3`, `${state.skies.length}/4`, "未发现"][index];
		});
		required(book, "[data-skies]").textContent = state.skies
			.map((scene) => skyNames[scene])
			.join(" · ");
		required(book, "[data-storage]").textContent = temporary()
			? "存档不可用，进度仅在本次浏览中保留。"
			: "进度只保存在当前浏览器中。";
	}
	function sceneChanged() {
		const scene = sky?.dataset.scene as Scene;
		host.toggleAttribute(
			"data-fox-still",
			sky?.dataset.motion === "static" || document.hidden || busy(),
		);
		if (scenes.includes(scene) && !document.hidden)
			updateIsland({ type: "sky", scene });
	}
	function react() {
		window.clearTimeout(timer);
		dock.dataset.foxState = "happy";
		timer = window.setTimeout(() => {
			dock.dataset.foxState = "awake";
			timer = window.setTimeout(() => {
				dock.dataset.foxState = "sleep";
			}, 45000);
		}, 850);
	}
	function greet() {
		const scene = sky?.dataset.scene;
		return scene === "night"
			? "夜深了，尾巴借你当枕头。"
			: scene === "dawn"
				? "早呀！第一缕阳光刚爬上云边。"
				: scene === "dusk"
					? "今天的晚霞和我的尾巴一样橘。"
					: "我是云团。要一起找篇笔记读吗？";
	}
	function openFox() {
		forced = true;
		setFox(true);
		dock.hidden = false;
		panel.hidden = false;
		button.setAttribute("aria-expanded", "true");
		speech.textContent = greet();
		react();
	}
	function closeMenus() {
		document.dispatchEvent(new Event("island:close-menus"));
		collapse();
	}
	function navigate(path: string) {
		if (![...pages, ...posts].some((item) => item.path === path)) return;
		dialog.close();
		book.close();
		collapse();
		const link = document.createElement("a");
		link.href = path;
		link.hidden = true;
		host.append(link);
		link.click();
		link.remove();
	}
	const api: TerminalAPI = {
		pages,
		posts,
		navigate,
		pet(action) {
			if (action === "hide") {
				setFox(false);
				return "云团去休息了，在设置中可以找回它。";
			}
			forced = true;
			setFox(true);
			updateDock();
			react();
			return action === "greet" ? greet() : "云团回来了。";
		},
		secret() {
			updateIsland({ type: "star" });
			return "✦ 星光来信 · 云团在浮空岛给你留了一盏灯。";
		},
		status() {
			const state = getIsland();
			return `云团${state.visible ? "在岛上" : "休息中"} · 彩蛋 ${discoveries(state).filter(Boolean).length}/3 · 天空 ${state.skies.length}/4${temporary() ? " · 临时存档" : ""}`;
		},
	};
	async function terminal() {
		if (loading || dialog.open) return;
		closeMenus();
		book.close();
		if (!stopTerminal) {
			loading = true;
			try {
				const module = await import("./terminal");
				if (signal.aborted) return;
				stopTerminal = module.mount(dialog, api);
			} catch {
				notify("终端加载失败，请刷新重试。");
				return;
			} finally {
				loading = false;
			}
		}
		if (!document.querySelector("dialog[open]")) {
			toast.hidden = true;
			dialog.showModal();
			dialog.querySelector("input")?.focus();
		}
	}
	function onClick(event: MouseEvent) {
		if (!(event.target instanceof Element)) return;
		const target = event.target;
		if (target.closest("[data-island-terminal]")) {
			void terminal();
			return;
		}
		if (target.closest("[data-island-book]")) {
			closeMenus();
			sync();
			toast.hidden = true;
			book.showModal();
			return;
		}
		if (target.closest("[data-book-fox]")) {
			book.close();
			openFox();
			button.focus();
			return;
		}
		if (target.closest("[data-close-book]")) {
			book.close();
			return;
		}
		if (!dock.contains(target)) {
			collapse();
			return;
		}
		if (target.closest(".fox-trigger")) {
			if (!panel.hidden) collapse();
			else openFox();
		}
		if (target.closest("[data-collapse]")) {
			collapse();
			button.focus();
		}
		if (target.closest("[data-hide]")) {
			setFox(false);
			notify("已隐藏云团，可在显示设置里恢复。");
		}
		if (target.closest("[data-pat]")) {
			updateIsland({ type: "pat" });
			react();
			speech.textContent = [
				"",
				"耳朵痒痒的，再摸一下？",
				"呼噜呼噜……还差一下！",
				"我们是朋友啦！去终端找找星光吧。",
			][getIsland().pats];
		}
		if (target.closest("[data-random]")) {
			const choices = posts.filter(
				(post) =>
					new URL(post.path, location.href).pathname !== location.pathname,
			);
			if (choices.length)
				navigate(choices[Math.floor(Math.random() * choices.length)].path);
			else speech.textContent = "暂时没有其他文章了。";
		}
	}
	document.addEventListener("click", onClick, { signal });
	document.addEventListener(
		"keydown",
		(event) => {
			if (
				event.isComposing ||
				event.defaultPrevented ||
				event.repeat ||
				event.metaKey ||
				event.ctrlKey ||
				event.altKey ||
				event.shiftKey ||
				document.querySelector("dialog[open]")
			)
				return;
			if (event.key === "Escape" && !panel.hidden) {
				collapse();
				button.focus();
				return;
			}
			if (
				event.key !== "`" ||
				busy() ||
				!(event.target instanceof Element) ||
				event.target.closest(
					"input,textarea,select,[contenteditable],[role=textbox]",
				)
			)
				return;
			event.preventDefault();
			void terminal();
		},
		{ signal },
	);
	window.addEventListener(
		"island:change",
		(event) => {
			sync();
			const index = (event as CustomEvent).detail?.unlocked;
			if (names[index] && !dialog.open)
				notify(`✦ 收集新印章 · ${names[index]}`);
		},
		{ signal },
	);
	window.addEventListener(
		"storage",
		(event) => {
			if (!event.key || event.key === islandKey) sync();
		},
		{ signal },
	);
	document.addEventListener(
		"swup:page:view",
		() => {
			forced = false;
			collapse();
			dialog.close();
			book.close();
			sync();
			sceneChanged();
		},
		{ signal },
	);
	narrow.addEventListener("change", updateDock, { signal });
	window.addEventListener(
		"scroll",
		() => {
			if (!narrow.matches) return;
			if (window.scrollY > 160) forced = false;
			updateDock();
		},
		{ signal, passive: true },
	);
	document.addEventListener("visibilitychange", sceneChanged, { signal });
	const observer = new MutationObserver(sceneChanged);
	if (sky)
		observer.observe(sky, {
			attributes: true,
			attributeFilter: ["data-scene", "data-motion"],
		});
	sceneChanged();
	sync();
	timer = window.setTimeout(() => {
		dock.dataset.foxState = "sleep";
	}, 45000);
	return () => {
		abort.abort();
		observer.disconnect();
		stopTerminal?.();
		window.clearTimeout(timer);
		window.clearTimeout(toastTimer);
	};
}

class IslandCompanion extends HTMLElement {
	private dispose?: () => void;
	connectedCallback() {
		this.dispose = mount(this);
	}
	disconnectedCallback() {
		this.dispose?.();
		this.dispose = undefined;
	}
}
if (!customElements.get("island-companion"))
	customElements.define("island-companion", IslandCompanion);
