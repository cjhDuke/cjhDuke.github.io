type Point = { x: number; y: number };

const INITIAL_POINTS: Point[] = [
	{ x: 0.12, y: 0.66 },
	{ x: 0.29, y: 0.08 },
	{ x: 0.7, y: 0.92 },
	{ x: 0.88, y: 0.34 },
];

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));
const mix = (a: Point, b: Point, t: number): Point => ({
	x: a.x + (b.x - a.x) * t,
	y: a.y + (b.y - a.y) * t,
});

export function mount(root: HTMLElement): () => void {
	const stage = root.querySelector<HTMLElement>(".lab-stage");
	const controls = root.querySelector<HTMLElement>(".lab-controls");
	if (!stage || !controls)
		throw new Error("Bezier 实验需要 .lab-stage 与 .lab-controls 容器");

	const style = document.createElement("style");
	style.textContent = `
		.bezier-lab { width: 100%; min-width: 0; color: var(--ink); font: 13px/1.5 system-ui, sans-serif; }
		.bezier-lab canvas { display:block; width:100%; height:auto; aspect-ratio: 1.48; border-radius:16px; touch-action:none; cursor:crosshair; outline:none; }
		.bezier-lab canvas:focus-visible { box-shadow:0 0 0 3px #77d5ff; }
		.bezier-panel { display:grid; gap:12px; align-content:start; }
		.bezier-heading { margin:0; color:var(--ink); font-size:14px; font-weight:650; }
		.bezier-caption { margin: -8px 0 0; color:var(--soft); font-size:12px; }
		.bezier-range { display:grid; gap:5px; }
		.bezier-range > span, .bezier-meta { display:flex; justify-content:space-between; gap:8px; color:var(--soft); }
		.bezier-range input { width:100%; accent-color:var(--accent); }
		.bezier-actions { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
		.bezier-actions button, .bezier-toggle { min-height:36px; border:1px solid #54748e; border-radius:9px; background:#18334a; color:#e7f5ff; cursor:pointer; }
		.bezier-actions button:hover, .bezier-toggle:hover { background:#224660; }
		.bezier-actions button:focus-visible, .bezier-toggle:focus-visible, .bezier-range input:focus-visible { outline:2px solid #80dfff; outline-offset:2px; }
		.bezier-toggle[aria-pressed="true"] { border-color:#66d7e5; background:#16485a; }
		.bezier-note { margin:0; color:var(--soft); font-size:11px; }
	`;
	document.head.append(style);

	const shell = document.createElement("div");
	shell.className = "bezier-lab";
	const canvas = document.createElement("canvas");
	canvas.setAttribute("role", "img");
	canvas.setAttribute(
		"aria-label",
		"三次贝塞尔曲线与 de Casteljau 逐级插值示意图，可拖动四个控制点",
	);
	canvas.tabIndex = 0;
	stage.replaceChildren(shell);
	shell.append(canvas);
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("当前浏览器无法创建画布");

	const panel = document.createElement("div");
	panel.className = "bezier-lab bezier-panel";
	panel.innerHTML = `
		<h2 class="bezier-heading">曲线控制台</h2>
		<p class="bezier-caption">拖动画布上的 P₀–P₃，观察插值如何汇成曲线。</p>
		<label class="bezier-range"><span>参数 <output data-t-value>0.36</output></span><input data-t type="range" min="0" max="1" step="0.001" value="0.36" aria-label="曲线参数 t"></label>
		<div class="bezier-actions"><button type="button" data-play aria-pressed="false">▶ 播放</button><button type="button" data-reset>↺ 重置</button></div>
		<button class="bezier-toggle" type="button" data-guides aria-pressed="true">辅助线：显示</button>
		<div class="bezier-meta"><span>曲线点 B(t)</span><output data-t-readout>0.360</output></div>
		<p class="bezier-note">以画布左上为原点，右下为 (1, 1)。黄色表示第一次插值，粉色表示第二次插值，亮点是第三次插值得到的曲线点。</p>
	`;
	controls.replaceChildren(panel);

	const requireControl = <T extends Element>(selector: string): T => {
		const element = panel.querySelector<T>(selector);
		if (!element) throw new Error(`Bezier 控件缺失：${selector}`);
		return element;
	};
	const slider = requireControl<HTMLInputElement>("[data-t]");
	const valueOutput = requireControl<HTMLOutputElement>("[data-t-value]");
	const readout = requireControl<HTMLOutputElement>("[data-t-readout]");
	const playButton = requireControl<HTMLButtonElement>("[data-play]");
	const resetButton = requireControl<HTMLButtonElement>("[data-reset]");
	const guidesButton = requireControl<HTMLButtonElement>("[data-guides]");
	let points = INITIAL_POINTS.map((p) => ({ ...p }));
	let t = 0.36;
	let guides = true;
	let playing = false;
	let animationFrame = 0;
	let previousTime = 0;
	let activePoint = -1;
	let width = 540;
	let height = 365;
	let dpr = 1;
	let disposed = false;

	const px = (p: Point): Point => ({ x: p.x * width, y: p.y * height });
	const lerpLevels = (): Point[][] => {
		const first = points.map(px);
		const second = [
			mix(first[0], first[1], t),
			mix(first[1], first[2], t),
			mix(first[2], first[3], t),
		];
		const third = [mix(second[0], second[1], t), mix(second[1], second[2], t)];
		const fourth = [mix(third[0], third[1], t)];
		return [first, second, third, fourth];
	};
	const draw = () => {
		if (disposed || !ctx) return;
		const pixelWidth = Math.max(1, Math.round(width * dpr));
		const pixelHeight = Math.max(1, Math.round(height * dpr));
		if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
			canvas.width = pixelWidth;
			canvas.height = pixelHeight;
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const sky = ctx.createLinearGradient(0, 0, 0, height);
		sky.addColorStop(0, "#10263d");
		sky.addColorStop(0.58, "#24506b");
		sky.addColorStop(1, "#17354a");
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, width, height);

		// 柔和的高空光晕与远处浮岛剪影，作为曲线的安静背景。
		const glow = ctx.createRadialGradient(
			width * 0.74,
			height * 0.22,
			3,
			width * 0.74,
			height * 0.22,
			height * 0.4,
		);
		glow.addColorStop(0, "rgba(151,226,239,.24)");
		glow.addColorStop(1, "rgba(151,226,239,0)");
		ctx.fillStyle = glow;
		ctx.fillRect(0, 0, width, height);
		ctx.globalAlpha = 0.24;
		ctx.fillStyle = "#86b8cc";
		ctx.beginPath();
		ctx.ellipse(
			width * 0.18,
			height * 0.78,
			width * 0.23,
			13,
			0,
			0,
			Math.PI * 2,
		);
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(width * 0.82, height * 0.2, width * 0.14, 8, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalAlpha = 1;

		// 细网格提供读数参照，不干扰主曲线。
		ctx.strokeStyle = "rgba(186,220,237,.09)";
		ctx.lineWidth = 1;
		for (let i = 1; i < 4; i++) {
			const x = (width * i) / 4;
			const y = (height * i) / 4;
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, height);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(width, y);
			ctx.stroke();
		}

		const screenPoints = points.map(px);
		if (guides) {
			ctx.beginPath();
			ctx.moveTo(screenPoints[0].x, screenPoints[0].y);
			for (const p of screenPoints.slice(1)) ctx.lineTo(p.x, p.y);
			ctx.strokeStyle = "rgba(191,224,244,.45)";
			ctx.lineWidth = 1.5;
			ctx.setLineDash([5, 6]);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		ctx.beginPath();
		for (let i = 0; i <= 120; i++) {
			const u = i / 120;
			const a = mix(screenPoints[0], screenPoints[1], u);
			const b = mix(screenPoints[1], screenPoints[2], u);
			const c = mix(screenPoints[2], screenPoints[3], u);
			const d = mix(a, b, u);
			const e = mix(b, c, u);
			const q = mix(d, e, u);
			if (i === 0) ctx.moveTo(q.x, q.y);
			else ctx.lineTo(q.x, q.y);
		}
		ctx.lineWidth = 4;
		ctx.lineCap = "round";
		ctx.strokeStyle = "rgba(39, 194, 214, .25)";
		ctx.stroke();
		ctx.lineWidth = 2.5;
		ctx.strokeStyle = "#8af0ec";
		ctx.stroke();

		const levels = lerpLevels();
		if (guides) {
			const colors = ["#f4b96f", "#ffc879", "#ff9f91"];
			for (let level = 1; level < levels.length; level++) {
				const row = levels[level];
				ctx.beginPath();
				ctx.moveTo(row[0].x, row[0].y);
				for (const p of row.slice(1)) ctx.lineTo(p.x, p.y);
				ctx.strokeStyle = colors[level - 1];
				ctx.globalAlpha = 0.82;
				ctx.lineWidth = level === 3 ? 2 : 1.5;
				ctx.setLineDash(level === 3 ? [] : [3, 4]);
				ctx.stroke();
				ctx.setLineDash([]);
				for (const p of row) {
					ctx.beginPath();
					ctx.arc(p.x, p.y, level === 3 ? 5.5 : 3.5, 0, Math.PI * 2);
					ctx.fillStyle = colors[level - 1];
					ctx.fill();
				}
			}
			ctx.globalAlpha = 1;
		}

		for (let i = 0; i < screenPoints.length; i++) {
			const p = screenPoints[i];
			ctx.beginPath();
			ctx.arc(p.x, p.y, i === activePoint ? 11 : 9, 0, Math.PI * 2);
			ctx.fillStyle = i === activePoint ? "#fff0c9" : "#d8f8ff";
			ctx.fill();
			ctx.lineWidth = 2.5;
			ctx.strokeStyle = i < 2 ? "#f5bd78" : "#82d8ee";
			ctx.stroke();
			ctx.font = "600 12px system-ui, sans-serif";
			ctx.textAlign = i === 0 ? "left" : i === 3 ? "right" : "center";
			ctx.textBaseline = "bottom";
			ctx.fillStyle = "#f0f8ff";
			ctx.shadowColor = "rgba(5,15,25,.7)";
			ctx.shadowBlur = 5;
			ctx.fillText(`P${i}`, p.x + (i === 0 ? 12 : i === 3 ? -12 : 0), p.y - 12);
			ctx.shadowBlur = 0;
		}
		const curvePoint = levels[3][0];
		ctx.beginPath();
		ctx.arc(curvePoint.x, curvePoint.y, 7, 0, Math.PI * 2);
		ctx.fillStyle = "#fff4cf";
		ctx.fill();
		ctx.lineWidth = 2;
		ctx.strokeStyle = "#efad66";
		ctx.stroke();

		// 左上角步骤标记让递推层次一眼可读。
		ctx.textAlign = "left";
		ctx.textBaseline = "top";
		readout.value = `(${(curvePoint.x / width).toFixed(3)}, ${(curvePoint.y / height).toFixed(3)})`;
	};
	const syncT = () => {
		slider.value = String(t);
		valueOutput.value = t.toFixed(3);
		valueOutput.textContent = t.toFixed(3);
	};
	const resize = () => {
		const bounds = canvas.getBoundingClientRect();
		if (bounds.width > 0) {
			width = bounds.width;
			height = width / 1.48;
		}
		dpr = Math.min(window.devicePixelRatio || 1, 3);
		draw();
	};
	const pointFromEvent = (event: PointerEvent): Point => {
		const rect = canvas.getBoundingClientRect();
		return {
			x: (event.clientX - rect.left) / rect.width,
			y: (event.clientY - rect.top) / rect.height,
		};
	};
	const pointerDown = (event: PointerEvent) => {
		const p = pointFromEvent(event);
		const rect = canvas.getBoundingClientRect();
		const radius =
			22 / Math.max(1, Math.min(rect.width / width, rect.height / height));
		let nearest = -1;
		let distance = radius;
		for (let i = 0; i < points.length; i++) {
			const dx = (points[i].x - p.x) * width;
			const dy = (points[i].y - p.y) * height;
			const candidate = Math.hypot(dx, dy);
			if (candidate < distance) {
				distance = candidate;
				nearest = i;
			}
		}
		if (nearest < 0) return;
		activePoint = nearest;
		canvas.setPointerCapture(event.pointerId);
		canvas.focus({ preventScroll: true });
		draw();
	};
	const pointerMove = (event: PointerEvent) => {
		if (activePoint < 0) return;
		const p = pointFromEvent(event);
		points[activePoint] = {
			x: clamp(p.x, 0.025, 0.975),
			y: clamp(p.y, 0.04, 0.96),
		};
		draw();
	};
	const pointerEnd = () => {
		activePoint = -1;
		draw();
	};
	const tick = (time: number) => {
		if (!playing || disposed) return;
		if (previousTime) t = (t + (time - previousTime) / 3600) % 1;
		previousTime = time;
		syncT();
		draw();
		animationFrame = requestAnimationFrame(tick);
	};
	const togglePlay = () => {
		playing = !playing;
		playButton.setAttribute("aria-pressed", String(playing));
		playButton.textContent = playing ? "Ⅱ 暂停" : "▶ 播放";
		if (playing) {
			previousTime = 0;
			animationFrame = requestAnimationFrame(tick);
		} else {
			cancelAnimationFrame(animationFrame);
			previousTime = 0;
		}
	};
	const onSlider = () => {
		t = Number(slider.value);
		syncT();
		draw();
	};
	const toggleGuides = () => {
		guides = !guides;
		guidesButton.setAttribute("aria-pressed", String(guides));
		guidesButton.textContent = `辅助线：${guides ? "显示" : "隐藏"}`;
		draw();
	};
	const reset = () => {
		points = INITIAL_POINTS.map((p) => ({ ...p }));
		t = 0.36;
		if (playing) togglePlay();
		syncT();
		draw();
	};

	canvas.addEventListener("pointerdown", pointerDown);
	canvas.addEventListener("pointermove", pointerMove);
	canvas.addEventListener("pointerup", pointerEnd);
	canvas.addEventListener("pointercancel", pointerEnd);
	slider.addEventListener("input", onSlider);
	playButton.addEventListener("click", togglePlay);
	guidesButton.addEventListener("click", toggleGuides);
	resetButton.addEventListener("click", reset);
	const observer = new ResizeObserver(resize);
	observer.observe(canvas);
	syncT();
	resize();

	return () => {
		disposed = true;
		cancelAnimationFrame(animationFrame);
		observer.disconnect();
		canvas.removeEventListener("pointerdown", pointerDown);
		canvas.removeEventListener("pointermove", pointerMove);
		canvas.removeEventListener("pointerup", pointerEnd);
		canvas.removeEventListener("pointercancel", pointerEnd);
		slider.removeEventListener("input", onSlider);
		playButton.removeEventListener("click", togglePlay);
		guidesButton.removeEventListener("click", toggleGuides);
		resetButton.removeEventListener("click", reset);
		style.remove();
		stage.replaceChildren();
		controls.replaceChildren();
	};
}
