import { DARK_MODE, DEFAULT_THEME, LIGHT_MODE } from "@constants/constants.ts";
import { expressiveCodeConfig } from "@/config";
import {
	readSky,
	resolveTime,
	type SkyTime,
	saveSky,
} from "@/lib/sky/preferences";
import type { LIGHT_DARK_MODE } from "@/types/config";

function readSetting(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function writeSetting(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		return;
	}
}

export function getDefaultHue(): number {
	const fallback = "250";
	const configCarrier = document.getElementById("config-carrier");
	return Number.parseInt(configCarrier?.dataset.hue || fallback, 10);
}

export function getHue(): number {
	const stored = readSetting("hue");
	return stored ? Number.parseInt(stored, 10) : getDefaultHue();
}

export function setHue(hue: number): void {
	writeSetting("hue", String(hue));
	const r = document.querySelector(":root") as HTMLElement;
	if (!r) {
		return;
	}
	r.style.setProperty("--hue", String(hue));
}

export type Appearance = SkyTime | "system";
let sessionMode: LIGHT_DARK_MODE | undefined;

export function getStoredTheme(): LIGHT_DARK_MODE {
	if (sessionMode) return sessionMode;
	const stored = readSetting("theme");
	return stored === "system" || stored === LIGHT_MODE || stored === DARK_MODE
		? stored
		: DEFAULT_THEME;
}

export function getAppearance(): Appearance {
	const mode = getStoredTheme();
	const time = readSky().skyTime;
	if (mode === "system") return mode;
	if (mode === DARK_MODE) return time === "dusk" ? "dusk" : "night";
	if (mode === LIGHT_MODE) return time === "dawn" ? "dawn" : "day";
	return time;
}

export function applyAppearance(now = new Date()) {
	const appearance = getAppearance();
	const scene =
		appearance === "system"
			? window.matchMedia("(prefers-color-scheme: dark)").matches
				? "night"
				: "day"
			: resolveTime(appearance, now);
	const root = document.documentElement;
	root.classList.toggle("dark", scene === "night" || scene === "dusk");
	root.dataset.scene = scene;
	root.dataset.theme = expressiveCodeConfig.theme;
	return scene;
}

export function setAppearance(appearance: Appearance) {
	const sky = readSky();
	sky.skyTime = appearance === "system" ? "auto" : appearance;
	sessionMode =
		appearance === "system" || appearance === "auto"
			? appearance
			: appearance === "night" || appearance === "dusk"
				? DARK_MODE
				: LIGHT_MODE;
	saveSky(sky);
	writeSetting("theme", sessionMode);
	applyAppearance();
	window.dispatchEvent(new CustomEvent("sky:change", { detail: sky }));
}

export function applyReadingOptions(size: number, plane: boolean) {
	const root = document.documentElement;
	root.style.setProperty("--reading-size", `${size}px`);
	root.classList.toggle("show-plane", plane);
	writeSetting("duke-blog:reading-size", String(size));
	writeSetting("duke-blog:plane", String(plane));
	window.dispatchEvent(new Event("reading:resize"));
}

export function readReadingOptions() {
	const size = Number(readSetting("duke-blog:reading-size"));
	return {
		size: Number.isInteger(size) && size >= 15 && size <= 22 ? size : 17,
		plane: readSetting("duke-blog:plane") === "true",
	};
}
