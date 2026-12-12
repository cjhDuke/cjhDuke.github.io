import { games } from "@/games/registry";
import { badges, readRecord, unlocked } from "@/lib/achievements";
import { discoveries, getIsland } from "@/lib/island/state";
import {
	type Appearance,
	getAppearance,
	setAppearance,
} from "@/utils/setting-utils";
import { islandIds, readVisits, temporaryVisits, visit } from "./visits";

class WorldMap extends HTMLElement {
	private cleanup?: () => void;
	connectedCallback() {
		this.cleanup?.();
		const controller = new AbortController();
		const { signal } = controller;
		const find = <T extends HTMLElement = HTMLElement>(selector: string) => {
			const node = this.querySelector<T>(selector);
			if (!node) throw new Error(selector);
			return node;
		};
		const map = find(".world-map");
		const picker = find<HTMLSelectElement>("select");
		const toggle = find("[data-toggle]");
		const sky = document.getElementById("sky");
		const observer = new MutationObserver(syncMotion);
		const world = this;
		function syncMotion() {
			world.classList.toggle("is-static", sky?.dataset.motion !== "full");
		}
		if (sky)
			observer.observe(sky, {
				attributes: true,
				attributeFilter: ["data-motion"],
			});
		syncMotion();
		const theme = () => {
			picker.value = getAppearance();
		};
		theme();
		window.addEventListener("sky:change", theme, { signal });
		picker.addEventListener(
			"change",
			() => setAppearance(picker.value as Appearance),
			{ signal },
		);
		toggle.addEventListener(
			"click",
			() => {
				toggle.textContent = this.classList.toggle("is-list")
					? "地图模式"
					: "列表模式";
			},
			{ signal },
		);
		const fox = () => {
			const state = getIsland();
			find(".guide").hidden = !state.visible;
			const stamps = discoveries(state);
			find("[data-island-book]").textContent =
				`印章 ${stamps.filter(Boolean).length}/${stamps.length}`;
		};
		fox();
		window.addEventListener("island:change", fox, { signal });
		const earned = unlocked(
			new Map(games.map(({ id }) => [id, readRecord(id)] as const)),
		);
		find("[data-earned]").textContent = `成就 ${earned.size}/${badges.length}`;
		const buttons = this.querySelectorAll<HTMLButtonElement>(".isle");
		const select = (index: number, visits = readVisits()) => {
			buttons.forEach((button, i) => {
				button.setAttribute("aria-pressed", String(i === index));
				button.dataset.visited = String(visits.includes(islandIds[i]));
				find(`#port-${islandIds[i]}`).hidden = i !== index;
			});
			const message =
				visits.length === 0
					? "点亮岛屿"
					: visits.length === islandIds.length
						? "群岛已点亮"
						: "已探索";
			find("[data-count]").textContent =
				`${message} ${visits.length}/${islandIds.length}${temporaryVisits() ? " · 临时" : ""}`;
		};
		buttons.forEach((button, i) => {
			button.addEventListener(
				"click",
				() => {
					select(i, visit(islandIds[i]));
				},
				{ signal },
			);
		});
		const previous = Array.from(buttons).findIndex(
			(b) => b.getAttribute("aria-pressed") === "true",
		);
		select(Math.max(0, previous));
		map.hidden = picker.hidden = toggle.hidden = find(".log").hidden = false;
		this.cleanup = () => {
			controller.abort();
			observer.disconnect();
		};
	}
	disconnectedCallback() {
		this.cleanup?.();
	}
}
if (!customElements.get("duke-world"))
	customElements.define("duke-world", WorldMap);
