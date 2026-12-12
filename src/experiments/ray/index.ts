type Vec = { x: number; y: number };
type Ball = { x: number; y: number; r: number; color: string };

const W = 900;
const H = 560;
const FLOOR = 500;
const SOURCE = { x: 76, y: 390 };
const COLORS = {
	muted: "#84a9c3",
	line: "#85d8ff",
	gold: "#ffc878",
};

export function mount(root: HTMLElement): () => void {
	const stage = root.querySelector<HTMLElement>(".lab-stage");
	const controls = root.querySelector<HTMLElement>(".lab-controls");
	if (!stage || !controls)
		throw new Error("Ray experiment requires .lab-stage and .lab-controls");

	const canvas = document.createElement("canvas");
	canvas.className = "ray-canvas";
	canvas.setAttribute("role", "img");
	canvas.setAttribute(
		"aria-label",
		"二维光线追踪实验场景，可拖动球体和射线方向",
	);
	canvas.style.cssText =
		"display:block;width:100%;height:auto;aspect-ratio:900/560;touch-action:none;cursor:grab";
	stage.append(canvas);
	const getContext = (element: HTMLCanvasElement): CanvasRenderingContext2D => {
		const context = element.getContext("2d");
		if (!context) {
			canvas.remove();
			throw new Error("Canvas 2D is unavailable");
		}
		return context;
	};
	const ctx = getContext(canvas);

	controls.innerHTML = `
		<label>入射角 <output data-angle>+5°</output><input data-angle-input type="range" min="-75" max="75" value="5" step="1" aria-label="入射角"></label>
		<label>反射次数 <output data-bounces>4</output><input data-bounce-input type="range" min="0" max="8" value="4" step="1" aria-label="反射次数"></label>
		<label><input data-normal type="checkbox" checked> 显示法线</label>
		<button type="button" data-reset>重置场景</button>
		<p>拖动球体改变位置，拖动光源旁的白点调整方向。</p>
		<output data-status aria-live="polite">拖动球体调整位置，拖动光线末端调整方向</output>`;
	const required = <T extends Element>(selector: string): T => {
		const element = controls.querySelector<T>(selector);
		if (!element) throw new Error(`Ray control is missing: ${selector}`);
		return element;
	};
	const angleInput = required<HTMLInputElement>("[data-angle-input]");
	const bounceInput = required<HTMLInputElement>("[data-bounce-input]");
	const showNormal = required<HTMLInputElement>("[data-normal]");
	const angleOutput = required<HTMLOutputElement>("[data-angle]");
	const bounceOutput = required<HTMLOutputElement>("[data-bounces]");
	const status = required<HTMLOutputElement>("[data-status]");
	const reset = required<HTMLButtonElement>("[data-reset]");
	let balls: Ball[] = [];
	let angle = Math.PI / 36;
	let bounces = 4;
	let dragging: number | "aim" | null = null;
	let frame = 0;
	let disposed = false;
	let cssWidth = 0;
	let cssHeight = 0;

	const initialBalls = (): Ball[] => [
		{ x: 390, y: 370, r: 66, color: "#73c9ef" },
		{ x: 610, y: 270, r: 48, color: "#b6a4ff" },
		{ x: 735, y: 405, r: 72, color: "#68d6c1" },
	];
	const normalize = (v: Vec): Vec => {
		const length = Math.hypot(v.x, v.y) || 1;
		return { x: v.x / length, y: v.y / length };
	};
	const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
	const setAngle = (value: number) => {
		angle = (value * Math.PI) / 180;
		angleInput.value = String(value);
		angleOutput.value = `${value < 0 ? "−" : "+"}${Math.abs(value)}°`;
		schedule();
	};

	function resize(): void {
		const rect = canvas.getBoundingClientRect();
		if (!rect.width) return;
		cssWidth = rect.width;
		cssHeight = (rect.width * H) / W;
		const dpr = Math.min(window.devicePixelRatio || 1, 3);
		canvas.width = Math.round(cssWidth * dpr);
		canvas.height = Math.round(cssHeight * dpr);
		ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
		draw();
	}

	function hit(
		from: Vec,
		dir: Vec,
	): { t: number; point: Vec; normal: Vec; label: string } | null {
		let nearest: { t: number; point: Vec; normal: Vec; label: string } | null =
			null;
		for (const [index, ball] of balls.entries()) {
			const offset = { x: from.x - ball.x, y: from.y - ball.y };
			const halfB = dot(offset, dir);
			const discriminant =
				halfB * halfB - (dot(offset, offset) - ball.r * ball.r);
			if (discriminant < 0) continue;
			const root = Math.sqrt(discriminant);
			const t = [-halfB - root, -halfB + root].find(
				(candidate) => candidate > 0.5,
			);
			if (t === undefined || (nearest && t >= nearest.t)) continue;
			const point = { x: from.x + dir.x * t, y: from.y + dir.y * t };
			nearest = {
				t,
				point,
				normal: normalize({ x: point.x - ball.x, y: point.y - ball.y }),
				label: `球体 ${index + 1}`,
			};
		}
		if (dir.y > 1e-6) {
			const t = (FLOOR - from.y) / dir.y;
			if (t > 0.5 && (!nearest || t < nearest.t))
				nearest = {
					t,
					point: { x: from.x + dir.x * t, y: FLOOR },
					normal: { x: 0, y: -1 },
					label: "地面",
				};
		}
		return nearest;
	}

	function draw(): void {
		if (disposed || !cssWidth) return;
		ctx.clearRect(0, 0, W, H);
		const bg = ctx.createLinearGradient(0, 0, W, H);
		bg.addColorStop(0, "#132a43");
		bg.addColorStop(1, "#0d1b30");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, W, H);
		ctx.strokeStyle = "rgba(151,205,237,.075)";
		ctx.lineWidth = 1;
		for (let x = 30; x < W; x += 45) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, FLOOR);
			ctx.stroke();
		}
		for (let y = 26; y < FLOOR; y += 45) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(W, y);
			ctx.stroke();
		}
		ctx.fillStyle = "#203d55";
		ctx.fillRect(0, FLOOR, W, H - FLOOR);
		ctx.strokeStyle = "#83aeca";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(0, FLOOR);
		ctx.lineTo(W, FLOOR);
		ctx.stroke();
		ctx.fillStyle = COLORS.muted;
		ctx.font = "13px system-ui, sans-serif";
		ctx.fillText("反射地面", W - 76, FLOOR + 28);

		balls.forEach((ball, index) => {
			const shade = ctx.createRadialGradient(
				ball.x - ball.r * 0.35,
				ball.y - ball.r * 0.4,
				2,
				ball.x,
				ball.y,
				ball.r,
			);
			shade.addColorStop(0, "#f1fbff");
			shade.addColorStop(0.12, ball.color);
			shade.addColorStop(1, "#17304c");
			ctx.beginPath();
			ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
			ctx.fillStyle = shade;
			ctx.fill();
			ctx.lineWidth = 2;
			ctx.strokeStyle = "rgba(216,244,255,.72)";
			ctx.stroke();
			ctx.fillStyle = "rgba(238,249,255,.86)";
			ctx.font = "12px system-ui, sans-serif";
			ctx.textAlign = "center";
			ctx.fillText(`球 ${index + 1}`, ball.x, ball.y + ball.r + 19);
		});

		const source = { ...SOURCE };
		let dir = normalize({ x: Math.cos(angle), y: Math.sin(angle) });
		let from = source;
		let reflections = 0;
		let lastHit: string | null = null;
		ctx.lineWidth = 3;
		ctx.lineCap = "round";
		ctx.strokeStyle = COLORS.line;
		ctx.shadowColor = "#74d8ff";
		ctx.shadowBlur = 13;
		for (let bounce = 0; bounce <= bounces; bounce++) {
			const collision = hit(from, dir);
			const exit = Math.min(
				Math.abs(dir.x) < 1e-9
					? Number.POSITIVE_INFINITY
					: (dir.x > 0 ? W - from.x : -from.x) / dir.x,
				dir.y < 0 ? -from.y / dir.y : Number.POSITIVE_INFINITY,
			);
			const length = Math.min(exit, collision?.t ?? Number.POSITIVE_INFINITY);
			if (!Number.isFinite(length) || length <= 0) break;
			ctx.strokeStyle = COLORS.line;
			ctx.lineWidth = 3;
			const end = {
				x: from.x + dir.x * length,
				y: from.y + dir.y * length,
			};
			ctx.beginPath();
			ctx.moveTo(from.x, from.y);
			ctx.lineTo(end.x, end.y);
			ctx.stroke();
			if (!collision || collision.t > exit) {
				break;
			}
			lastHit = collision.label;
			ctx.shadowBlur = 0;
			ctx.beginPath();
			ctx.arc(end.x, end.y, 6, 0, Math.PI * 2);
			ctx.fillStyle = COLORS.gold;
			ctx.fill();
			if (showNormal.checked) {
				ctx.beginPath();
				ctx.setLineDash([5, 5]);
				ctx.strokeStyle = "#ffe0a6";
				ctx.lineWidth = 1.5;
				ctx.moveTo(
					end.x - collision.normal.x * 34,
					end.y - collision.normal.y * 34,
				);
				ctx.lineTo(
					end.x + collision.normal.x * 34,
					end.y + collision.normal.y * 34,
				);
				ctx.stroke();
				ctx.setLineDash([]);
			}
			if (bounce === bounces) break;
			reflections++;
			const projection = 2 * dot(dir, collision.normal);
			dir = normalize({
				x: dir.x - projection * collision.normal.x,
				y: dir.y - projection * collision.normal.y,
			});
			from = { x: end.x + dir.x * 0.8, y: end.y + dir.y * 0.8 };
		}
		ctx.shadowBlur = 0;
		ctx.textAlign = "left";
		ctx.beginPath();
		ctx.arc(SOURCE.x, SOURCE.y, 9, 0, Math.PI * 2);
		ctx.fillStyle = COLORS.gold;
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(SOURCE.x, SOURCE.y);
		ctx.lineTo(
			SOURCE.x + Math.cos(angle) * 76,
			SOURCE.y + Math.sin(angle) * 76,
		);
		ctx.strokeStyle = "#fff0c7";
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(
			SOURCE.x + Math.cos(angle) * 76,
			SOURCE.y + Math.sin(angle) * 76,
			8,
			0,
			Math.PI * 2,
		);
		ctx.fillStyle = "#fff0c7";
		ctx.fill();
		const isMiss = !lastHit;
		status.value = isMiss
			? "未命中 · 光线离开了画面"
			: `最后命中${lastHit} · 已反射 ${reflections} 次`;
	}

	function schedule(): void {
		if (frame) cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			frame = 0;
			draw();
		});
	}
	function pointFromEvent(event: PointerEvent): Vec {
		const rect = canvas.getBoundingClientRect();
		return {
			x: ((event.clientX - rect.left) / rect.width) * W,
			y: ((event.clientY - rect.top) / rect.height) * H,
		};
	}
	function onPointerDown(event: PointerEvent): void {
		const point = pointFromEvent(event);
		const tip = {
			x: SOURCE.x + Math.cos(angle) * 76,
			y: SOURCE.y + Math.sin(angle) * 76,
		};
		if (
			Math.hypot(point.x - tip.x, point.y - tip.y) < 26 ||
			Math.hypot(point.x - SOURCE.x, point.y - SOURCE.y) < 24
		)
			dragging = "aim";
		else {
			const index = balls.findIndex(
				(ball) => Math.hypot(point.x - ball.x, point.y - ball.y) < ball.r,
			);
			if (index >= 0) dragging = index;
		}
		if (dragging !== null) {
			canvas.setPointerCapture(event.pointerId);
			canvas.style.cursor = "grabbing";
			event.preventDefault();
		}
	}
	function onPointerMove(event: PointerEvent): void {
		if (dragging === null) return;
		const point = pointFromEvent(event);
		if (dragging === "aim") {
			const value = Math.round(
				(Math.atan2(point.y - SOURCE.y, point.x - SOURCE.x) * 180) / Math.PI,
			);
			setAngle(Math.max(-75, Math.min(75, value)));
		} else {
			const ball = balls[dragging];
			ball.x = Math.max(ball.r + 5, Math.min(W - ball.r - 5, point.x));
			ball.y = Math.max(ball.r + 12, Math.min(FLOOR - ball.r - 4, point.y));
			schedule();
		}
	}
	function onPointerUp(): void {
		dragging = null;
		canvas.style.cursor = "grab";
	}
	function onAngleInput(): void {
		setAngle(Number(angleInput.value));
	}
	function onBounceInput(): void {
		bounces = Number(bounceInput.value);
		bounceOutput.value = String(bounces);
		schedule();
	}
	function onReset(): void {
		balls = initialBalls();
		setAngle(5);
		bounces = 4;
		bounceInput.value = "4";
		bounceOutput.value = "4";
		showNormal.checked = true;
		schedule();
	}
	function onNormalChange(): void {
		schedule();
	}

	angleInput.addEventListener("input", onAngleInput);
	bounceInput.addEventListener("input", onBounceInput);
	showNormal.addEventListener("change", onNormalChange);
	reset.addEventListener("click", onReset);
	canvas.addEventListener("pointerdown", onPointerDown);
	canvas.addEventListener("pointermove", onPointerMove);
	canvas.addEventListener("pointerup", onPointerUp);
	canvas.addEventListener("pointercancel", onPointerUp);
	window.addEventListener("resize", resize);
	balls = initialBalls();
	const observer =
		typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
	observer?.observe(canvas);
	resize();

	return () => {
		if (disposed) return;
		disposed = true;
		if (frame) cancelAnimationFrame(frame);
		observer?.disconnect();
		window.removeEventListener("resize", resize);
		angleInput.removeEventListener("input", onAngleInput);
		bounceInput.removeEventListener("input", onBounceInput);
		showNormal.removeEventListener("change", onNormalChange);
		reset.removeEventListener("click", onReset);
		canvas.removeEventListener("pointerdown", onPointerDown);
		canvas.removeEventListener("pointermove", onPointerMove);
		canvas.removeEventListener("pointerup", onPointerUp);
		canvas.removeEventListener("pointercancel", onPointerUp);
		canvas.remove();
		controls.replaceChildren();
	};
}
