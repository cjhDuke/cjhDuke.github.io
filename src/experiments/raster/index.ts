type Point = { x: number; y: number };

const INITIAL: Point[] = [
	{ x: 3.15, y: 1.35 },
	{ x: 14.7, y: 2.25 },
	{ x: 8.1, y: 7.45 },
];
const ORANGE = ["#ffad55", "#ff8c42", "#ffd07b"];

function barycentric(
	point: Point,
	triangle: Point[],
): [number, number, number] | null {
	const [a, b, c] = triangle;
	const denominator = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
	if (Math.abs(denominator) < 1e-9) return null;
	const u =
		((b.y - c.y) * (point.x - c.x) + (c.x - b.x) * (point.y - c.y)) /
		denominator;
	const v =
		((c.y - a.y) * (point.x - c.x) + (a.x - c.x) * (point.y - c.y)) /
		denominator;
	return [u, v, 1 - u - v];
}

function samplePattern(count: number): Point[] {
	const columns = count === 1 ? 1 : count === 2 ? 2 : count === 4 ? 2 : 4;
	const rows = count / columns;
	return Array.from({ length: count }, (_, index) => ({
		x: ((index % columns) + 0.5) / columns,
		y: (Math.floor(index / columns) + 0.5) / rows,
	}));
}

export function mount(root: HTMLElement): () => void {
	const stage = root.querySelector<HTMLElement>(".lab-stage");
	const controls = root.querySelector<HTMLElement>(".lab-controls");
	if (!stage || !controls)
		throw new Error("光栅化实验需要 .lab-stage 和 .lab-controls");

	const style = document.createElement("style");
	style.textContent = `
		.raster-lab{--raster-ink:#183957;--raster-muted:#55758d;--raster-line:#6e92aa;--raster-paper:#edf6fb;color:var(--raster-ink);font:14px/1.5 system-ui,sans-serif}
		html.dark .raster-lab{--raster-ink:#e3f2ff;--raster-muted:#a9c7df;--raster-line:#6c8aa3;--raster-paper:#102943}
		.raster-lab .raster-canvas{display:block;width:100%;height:auto;aspect-ratio:2/1;border-radius:16px;background:var(--raster-paper);touch-action:none;outline-offset:4px}
		.raster-lab .raster-caption{margin:10px 2px 0;color:var(--raster-muted);font-size:12px}
		.raster-lab.raster-controls{display:grid;gap:12px}
		.raster-controls label{display:grid;gap:4px;color:var(--raster-muted)}
		.raster-lab .raster-actions,.raster-lab .raster-toggles,.raster-lab .raster-vertices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
		.raster-controls button{min-height:38px}
		.raster-lab .raster-info{min-height:3em;margin:0;color:var(--raster-muted);font-variant-numeric:tabular-nums}
	`;
	root.append(style);
	stage.replaceChildren();
	controls.replaceChildren();
	const shell = document.createElement("div");
	shell.className = "raster-lab";
	const canvas = document.createElement("canvas");
	canvas.className = "raster-canvas";
	canvas.tabIndex = 0;
	canvas.setAttribute("role", "img");
	canvas.setAttribute(
		"aria-label",
		"三角形像素覆盖率光栅化画布。拖动橙色顶点，或选择顶点后用方向键移动。",
	);
	const caption = document.createElement("p");
	caption.className = "raster-caption";
	caption.textContent =
		"拖动橙色顶点调整三角形；选中顶点后可用方向键微调。蓝色深浅表示该像素的采样覆盖率。";
	shell.append(canvas, caption);
	stage.append(shell);

	const panel = document.createElement("div");
	panel.className = "raster-lab raster-controls";
	panel.innerHTML = `
		<label>网格列数 <input data-columns type="number" min="6" max="36" step="1" value="18"></label>
		<label>网格行数 <input data-rows type="number" min="4" max="18" step="1" value="9"></label>
		<label>每像素子采样点 <select data-samples><option value="1">1 个点 · 中心采样</option><option value="2">2 个点</option><option value="4">4 个点</option><option value="8">8 个点</option></select></label>
		<div class="raster-toggles"><button type="button" data-toggle="grid" aria-pressed="true">显示网格</button><button type="button" data-toggle="samples" aria-pressed="false">显示采样点</button><button type="button" data-toggle="bary" aria-pressed="false">重心坐标</button></div>
		<div class="raster-vertices" aria-label="选择要用键盘移动的顶点"></div>
		<div class="raster-actions"><button type="button" data-reset>重置</button><button type="button" data-random>随机三角形</button></div>
		<output class="raster-info" aria-live="polite"></output>
	`;
	controls.append(panel);
	function required<T extends Element>(selector: string): T {
		const element = panel.querySelector<T>(selector);
		if (!element) throw new Error(`光栅化控件缺少 ${selector}`);
		return element;
	}
	const canvasContext = canvas.getContext("2d");
	if (!canvasContext) throw new Error("无法创建光栅化画布");
	const context = canvasContext;
	const columnsInput = required<HTMLInputElement>("[data-columns]");
	const rowsInput = required<HTMLInputElement>("[data-rows]");
	const sampleSelect = required<HTMLSelectElement>("[data-samples]");
	const info = required<HTMLOutputElement>("output");
	const vertexControls = required<HTMLDivElement>(".raster-vertices");
	const resetButton = required<HTMLButtonElement>("[data-reset]");
	const randomButton = required<HTMLButtonElement>("[data-random]");
	let columns = 18;
	let rows = 9;
	let vertices = INITIAL.map((point) => ({ ...point }));
	let selectedVertex = 0;
	let draggedVertex = -1;
	let pointerId: number | null = null;
	let hover: Point | null = null;
	let showGrid = true;
	let showSamples = false;
	let showBary = false;
	let disposed = false;
	let frame = 0;
	let cssWidth = 540;
	let cssHeight = 270;
	let dpr = 1;

	function themeColor(name: string, fallback: string): string {
		return getComputedStyle(shell).getPropertyValue(name).trim() || fallback;
	}
	function normalize(point: Point): Point {
		return {
			x: Math.max(0, Math.min(columns, point.x)),
			y: Math.max(0, Math.min(rows, point.y)),
		};
	}
	function updateVertexButtons(): void {
		vertexControls.replaceChildren();
		vertices.forEach((_, index) => {
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = `顶点 ${index + 1}`;
			button.setAttribute("aria-pressed", String(index === selectedVertex));
			button.addEventListener("click", () => {
				selectedVertex = index;
				updateVertexButtons();
				canvas.focus();
				draw();
			});
			vertexControls.append(button);
		});
	}
	function draw(): void {
		if (disposed) return;
		context.setTransform(dpr, 0, 0, dpr, 0, 0);
		context.clearRect(0, 0, cssWidth, cssHeight);
		context.fillStyle = themeColor("--raster-paper", "#edf6fb");
		context.fillRect(0, 0, cssWidth, cssHeight);
		const cellW = cssWidth / columns;
		const cellH = cssHeight / rows;
		const pattern = samplePattern(Number(sampleSelect.value));
		const degenerate = barycentric(vertices[0], vertices) === null;
		let covered = 0;
		if (!degenerate) {
			for (let row = 0; row < rows; row++) {
				for (let column = 0; column < columns; column++) {
					let inside = 0;
					for (const sample of pattern) {
						const weights = barycentric(
							{ x: column + sample.x, y: row + sample.y },
							vertices,
						);
						if (weights?.every((weight) => weight >= -1e-9)) inside++;
					}
					if (inside) {
						covered++;
						context.fillStyle = `rgba(24, 145, 198, ${(inside / pattern.length) * 0.84})`;
						context.fillRect(column * cellW, row * cellH, cellW, cellH);
					}
				}
			}
		}
		if (showGrid) {
			context.beginPath();
			for (let column = 0; column <= columns; column++) {
				context.moveTo(column * cellW, 0);
				context.lineTo(column * cellW, cssHeight);
			}
			for (let row = 0; row <= rows; row++) {
				context.moveTo(0, row * cellH);
				context.lineTo(cssWidth, row * cellH);
			}
			context.strokeStyle = themeColor("--raster-line", "#6e92aa");
			context.globalAlpha = 0.34;
			context.lineWidth = 0.7;
			context.stroke();
			context.globalAlpha = 1;
		}
		if (showSamples) {
			context.fillStyle = "#397d9f";
			for (let row = 0; row < rows; row++)
				for (let column = 0; column < columns; column++)
					for (const sample of pattern) {
						context.beginPath();
						context.arc(
							(column + sample.x) * cellW,
							(row + sample.y) * cellH,
							Math.max(1.2, Math.min(cellW, cellH) * 0.045),
							0,
							Math.PI * 2,
						);
						context.fill();
					}
		}
		context.beginPath();
		vertices.forEach((point, index) => {
			const x = point.x * cellW;
			const y = point.y * cellH;
			if (index === 0) context.moveTo(x, y);
			else context.lineTo(x, y);
		});
		context.closePath();
		context.strokeStyle = "rgba(236, 139, 62, .82)";
		context.lineWidth = 1.5;
		context.stroke();
		vertices.forEach((point, index) => {
			context.beginPath();
			context.arc(
				point.x * cellW,
				point.y * cellH,
				Math.max(6, Math.min(cellW, cellH) * 0.23),
				0,
				Math.PI * 2,
			);
			context.fillStyle = ORANGE[index];
			context.fill();
			context.lineWidth = index === selectedVertex ? 3 : 1.5;
			context.strokeStyle = index === selectedVertex ? "#fff7e9" : "#9a5729";
			context.stroke();
		});
		if (showBary && hover) {
			const weights = barycentric(hover, vertices);
			if (weights) {
				const message = weights
					.map((value) => Math.max(0, Math.min(1, value)).toFixed(2))
					.join(" · ");
				const x = Math.min(cssWidth - 156, Math.max(4, hover.x * cellW + 8));
				const y = Math.min(cssHeight - 24, Math.max(20, hover.y * cellH - 8));
				context.font = "12px system-ui";
				context.fillStyle = "rgba(12, 39, 62, .86)";
				context.beginPath();
				context.roundRect(x - 4, y - 15, 152, 21, 6);
				context.fill();
				context.fillStyle = "#fff";
				context.fillText(`重心坐标 ${message}`, x, y);
			}
		}
		const baryAtHover =
			hover && !degenerate ? barycentric(hover, vertices) : null;
		info.textContent = degenerate
			? "三角形已退化，面积为零；没有像素被覆盖。拖动顶点即可恢复。"
			: `覆盖 ${covered} 格 · ${pattern.length} 点/像素${baryAtHover ? ` · λ (${baryAtHover.map((value) => value.toFixed(2)).join(", ")})` : ""}`;
	}
	function scheduleDraw(): void {
		if (frame) cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			frame = 0;
			draw();
		});
	}
	function resize(): void {
		const rect = canvas.getBoundingClientRect();
		if (!rect.width) return;
		cssWidth = rect.width;
		cssHeight = cssWidth / 2;
		dpr = Math.min(3, window.devicePixelRatio || 1);
		canvas.width = Math.round(cssWidth * dpr);
		canvas.height = Math.round(cssHeight * dpr);
		canvas.style.height = `${cssHeight}px`;
		draw();
	}
	function toGrid(event: PointerEvent): Point {
		const rect = canvas.getBoundingClientRect();
		return {
			x: ((event.clientX - rect.left) / rect.width) * columns,
			y: ((event.clientY - rect.top) / rect.height) * rows,
		};
	}
	function onPointerDown(event: PointerEvent): void {
		const position = toGrid(event);
		const distances = vertices.map((point) =>
			Math.hypot(
				((point.x - position.x) * cssWidth) / columns,
				((point.y - position.y) * cssHeight) / rows,
			),
		);
		const nearest = distances.indexOf(Math.min(...distances));
		if (distances[nearest] > 24) return;
		draggedVertex = nearest;
		selectedVertex = nearest;
		pointerId = event.pointerId;
		canvas.setPointerCapture(event.pointerId);
		updateVertexButtons();
		event.preventDefault();
		draw();
	}
	function onPointerMove(event: PointerEvent): void {
		hover = toGrid(event);
		if (draggedVertex >= 0 && pointerId === event.pointerId)
			vertices[draggedVertex] = normalize(hover);
		scheduleDraw();
	}
	function finishPointer(event: PointerEvent): void {
		if (pointerId === event.pointerId) {
			draggedVertex = -1;
			pointerId = null;
			if (canvas.hasPointerCapture(event.pointerId))
				canvas.releasePointerCapture(event.pointerId);
		}
	}
	function onPointerLeave(): void {
		if (draggedVertex < 0) {
			hover = null;
			scheduleDraw();
		}
	}
	function onKeyDown(event: KeyboardEvent): void {
		const movement: Record<string, Point> = {
			ArrowLeft: { x: -0.25, y: 0 },
			ArrowRight: { x: 0.25, y: 0 },
			ArrowUp: { x: 0, y: -0.25 },
			ArrowDown: { x: 0, y: 0.25 },
		};
		const delta = movement[event.key];
		if (!delta) return;
		event.preventDefault();
		vertices[selectedVertex] = normalize({
			x: vertices[selectedVertex].x + delta.x,
			y: vertices[selectedVertex].y + delta.y,
		});
		draw();
	}
	function toggle(name: string): void {
		const button = required<HTMLButtonElement>(`[data-toggle="${name}"]`);
		const value = button.getAttribute("aria-pressed") !== "true";
		button.setAttribute("aria-pressed", String(value));
		if (name === "grid") showGrid = value;
		if (name === "samples") showSamples = value;
		if (name === "bary") showBary = value;
		draw();
	}
	function onToggleClick(event: Event): void {
		const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
			"[data-toggle]",
		);
		if (button?.dataset.toggle) toggle(button.dataset.toggle);
	}
	function onDimensionsChange(): void {
		columns = Math.max(
			6,
			Math.min(36, Math.round(Number(columnsInput.value) || 18)),
		);
		rows = Math.max(4, Math.min(18, Math.round(Number(rowsInput.value) || 9)));
		columnsInput.value = String(columns);
		rowsInput.value = String(rows);
		vertices = vertices.map(normalize);
		resize();
	}
	function onReset(): void {
		columns = 18;
		rows = 9;
		columnsInput.value = "18";
		rowsInput.value = "9";
		sampleSelect.value = "1";
		vertices = INITIAL.map((point) => ({ ...point }));
		selectedVertex = 0;
		hover = null;
		for (const [name, value] of [
			["grid", true],
			["samples", false],
			["bary", false],
		] as const) {
			const button = required<HTMLButtonElement>(`[data-toggle="${name}"]`);
			button.setAttribute("aria-pressed", String(value));
		}
		showGrid = true;
		showSamples = false;
		showBary = false;
		updateVertexButtons();
		resize();
	}
	function onRandom(): void {
		const marginX = columns * 0.12;
		const marginY = rows * 0.12;
		vertices = Array.from({ length: 3 }, () => ({
			x: marginX + Math.random() * (columns - marginX * 2),
			y: marginY + Math.random() * (rows - marginY * 2),
		}));
		if (barycentric(vertices[0], vertices) === null)
			vertices[2].y = Math.min(rows, vertices[2].y + 1);
		selectedVertex = 0;
		updateVertexButtons();
		draw();
	}
	const themeObserver = new MutationObserver(scheduleDraw);
	themeObserver.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class"],
	});
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);
	canvas.addEventListener("pointerdown", onPointerDown);
	canvas.addEventListener("pointermove", onPointerMove);
	canvas.addEventListener("pointerup", finishPointer);
	canvas.addEventListener("pointercancel", finishPointer);
	canvas.addEventListener("pointerleave", onPointerLeave);
	canvas.addEventListener("keydown", onKeyDown);
	columnsInput.addEventListener("change", onDimensionsChange);
	rowsInput.addEventListener("change", onDimensionsChange);
	sampleSelect.addEventListener("change", draw);
	panel.addEventListener("click", onToggleClick);
	resetButton.addEventListener("click", onReset);
	randomButton.addEventListener("click", onRandom);
	updateVertexButtons();
	resize();

	return () => {
		if (disposed) return;
		disposed = true;
		themeObserver.disconnect();
		resizeObserver.disconnect();
		if (frame) cancelAnimationFrame(frame);
		canvas.removeEventListener("pointerdown", onPointerDown);
		canvas.removeEventListener("pointermove", onPointerMove);
		canvas.removeEventListener("pointerup", finishPointer);
		canvas.removeEventListener("pointercancel", finishPointer);
		canvas.removeEventListener("pointerleave", onPointerLeave);
		canvas.removeEventListener("keydown", onKeyDown);
		columnsInput.removeEventListener("change", onDimensionsChange);
		rowsInput.removeEventListener("change", onDimensionsChange);
		sampleSelect.removeEventListener("change", draw);
		panel.removeEventListener("click", onToggleClick);
		resetButton.removeEventListener("click", onReset);
		randomButton.removeEventListener("click", onRandom);
		stage.replaceChildren();
		controls.replaceChildren();
		style.remove();
	};
}
