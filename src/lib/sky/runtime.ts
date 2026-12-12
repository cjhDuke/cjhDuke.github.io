import { applyAppearance, getAppearance } from "@/utils/setting-utils";
import { url } from "@/utils/url-utils";
import { createParticles } from "./particles";
import { readSky, resolveMotion, type SkyPreferences } from "./preferences";

export function mountSky(root: HTMLElement, canvas: HTMLCanvasElement) {
	const controller = new AbortController();
	const { signal } = controller;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const small = matchMedia("(max-width: 768px), (pointer: coarse)");
	const fine = matchMedia("(hover: hover) and (pointer: fine)");
	let particles: ReturnType<typeof createParticles> | undefined;
	let preferences = readSky();
	let scene = applyAppearance();
	let visible = false;
	let frame = 0;
	let tick = 0;
	let elapsed = 0;
	let previous = 0;
	let horizontal = 0;
	let vertical = 0;
	let pending = false;

	function paint(now: number) {
		if (pending) {
			root.style.setProperty("--sky-x", `${horizontal}px`);
			root.style.setProperty("--sky-y", `${vertical}px`);
			pending = false;
		}
		if (!previous || now - previous >= 1000 / 30 - 1) {
			if (previous) elapsed += Math.min(100, now - previous);
			previous = now;
			particles?.draw(scene, preferences.seasonal, elapsed);
		}
		frame = requestAnimationFrame(paint);
	}

	function refresh() {
		const now = new Date();
		scene = applyAppearance(now);
		const reading = location.pathname.startsWith(url("/posts/"));
		const limited = small.matches || navigator.hardwareConcurrency <= 4;
		const mode = resolveMotion(
			preferences.motion,
			reduced.matches || reading,
			limited,
		);
		const running = visible && !document.hidden && mode !== "static";
		root.dataset.scene = scene;
		root.dataset.motion = mode;
		root.dataset.running = String(running);
		window.clearTimeout(tick);
		if (getAppearance() === "auto" && !document.hidden) {
			const nextHour = new Date(now);
			nextHour.setHours(now.getHours() + 1, 0, 0, 0);
			tick = window.setTimeout(refresh, nextHour.getTime() - now.getTime());
		}
		if (!running || !preferences.parallax || !fine.matches || mode !== "full") {
			root.style.removeProperty("--sky-x");
			root.style.removeProperty("--sky-y");
			pending = false;
		}
		if (running && mode === "full") {
			if (!frame) {
				particles ??= createParticles(canvas);
				particles.resize();
				frame = requestAnimationFrame(paint);
			}
		} else {
			cancelAnimationFrame(frame);
			frame = previous = 0;
			particles?.clear();
		}
	}

	const visibility = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		refresh();
	});
	visibility.observe(root);
	const resize = new ResizeObserver(() => {
		if (frame) particles?.resize();
	});
	resize.observe(root);
	for (const media of [
		reduced,
		small,
		fine,
		matchMedia("(prefers-color-scheme: dark)"),
	]) {
		media.addEventListener("change", refresh, { signal });
	}
	document.addEventListener("visibilitychange", refresh, { signal });
	document.addEventListener("swup:page:view", refresh, { signal });
	window.addEventListener("pageshow", refresh, { signal });
	window.addEventListener(
		"sky:change",
		(event) => {
			preferences = (event as CustomEvent<SkyPreferences>).detail;
			refresh();
		},
		{ signal },
	);
	window.addEventListener(
		"pointermove",
		(event) => {
			if (
				!frame ||
				!preferences.parallax ||
				!fine.matches ||
				event.pointerType !== "mouse"
			)
				return;
			horizontal = (event.clientX / innerWidth - 0.5) * 16;
			vertical = (event.clientY / innerHeight - 0.5) * 10;
			pending = true;
		},
		{ signal },
	);
	window.addEventListener(
		"click",
		(event) => {
			if (!frame || !preferences.clicks || !event.detail) return;
			const bounds = root.getBoundingClientRect();
			if (event.clientY > bounds.bottom || event.clientY < bounds.top) return;
			if (
				event.target instanceof Element &&
				event.target.closest("a, button, label, input, select, #navbar")
			)
				return;
			const spark = document.createElement("span");
			spark.textContent = "✧";
			spark.className = "sky-spark";
			spark.style.left = `${event.clientX - bounds.left}px`;
			spark.style.top = `${event.clientY - bounds.top}px`;
			root.append(spark);
			const effect = spark.animate(
				[
					{ transform: "translate(-50%, -50%) scale(.3)" },
					{ transform: "translate(-50%, -90%) scale(1.6)", opacity: 0 },
				],
				{ duration: 530, easing: "ease-out" },
			);
			effect.onfinish = () => spark.remove();
		},
		{ signal },
	);
	refresh();
	return () => {
		controller.abort();
		resize.disconnect();
		visibility.disconnect();
		cancelAnimationFrame(frame);
		window.clearTimeout(tick);
	};
}
