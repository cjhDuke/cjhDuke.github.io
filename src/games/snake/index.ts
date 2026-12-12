import "./style.css";

type Point = { x: number; y: number };
type Direction = "up" | "down" | "left" | "right";
const SIZE = 16;
const GOAL = 15;
const SPEED = 145;
const VECTORS: Record<Direction, Point> = {
	up: { x: 0, y: -1 },
	down: { x: 0, y: 1 },
	left: { x: -1, y: 0 },
	right: { x: 1, y: 0 },
};
const OPPOSITE: Record<Direction, Direction> = {
	up: "down",
	down: "up",
	left: "right",
	right: "left",
};

export function mount(root: HTMLElement): () => void {
	root.innerHTML = `
		<section class="game-snake" aria-label="星轨长蛇游戏">
			<header class="game-snake__header">
				<div><h2>星轨长蛇</h2></div>
				<div class="game-snake__stats" aria-live="polite">
					<div><span>星光</span><strong data-score>0</strong></div>
					<div><span>步数</span><strong data-steps>0</strong></div>
				</div>
			</header>
			<div class="game-snake__board-wrap">
				<canvas class="game-snake__board" width="480" height="480" aria-label="游戏棋盘"></canvas>
				<div class="game-snake__overlay" data-overlay>
					<span class="game-snake__orbit" aria-hidden="true">✦</span>
					<strong data-message>准备好追逐星光了吗？</strong>
					<span data-submessage>收集 15 颗星，点亮整条星轨</span>
					<button class="game-snake__button" data-start>开始旅程</button>
				</div>
			</div>
			<div class="game-snake__actions">
				<p class="game-snake__status" data-status>等待出发</p>
				<button class="game-snake__button game-snake__button--quiet" data-pause disabled>暂停</button>
				<button class="game-snake__button game-snake__button--quiet" data-restart>重新开始</button>
			</div>
			<div class="game-snake__dpad" aria-label="触摸方向控制">
				<button data-dir="up" aria-label="向上">↑</button>
				<button data-dir="left" aria-label="向左">←</button>
				<button data-dir="down" aria-label="向下">↓</button>
				<button data-dir="right" aria-label="向右">→</button>
			</div>
			<p class="game-snake__hint">方向键或触摸转向 · 每 5 颗星获得 3 秒穿墙 · 撞上自己即结束</p>
		</section>`;

	const required = <T extends Element>(selector: string): T => {
		const element = root.querySelector<T>(selector);
		if (!element) throw new Error(`Snake game element is missing: ${selector}`);
		return element;
	};
	const game = required<HTMLElement>(".game-snake");
	const canvas = required<HTMLCanvasElement>("canvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		root.replaceChildren();
		return () => {};
	}
	const scoreLabel = required<HTMLElement>("[data-score]");
	const stepsLabel = required<HTMLElement>("[data-steps]");
	const status = required<HTMLElement>("[data-status]");
	const overlay = required<HTMLElement>("[data-overlay]");
	const message = required<HTMLElement>("[data-message]");
	const submessage = required<HTMLElement>("[data-submessage]");
	const startButton = required<HTMLButtonElement>("[data-start]");
	const pauseButton = required<HTMLButtonElement>("[data-pause]");
	let snake: Point[] = [];
	let food: Point = { x: 10, y: 8 };
	let direction: Direction = "right";
	let queuedDirection: Direction = "right";
	let score = 0;
	let steps = 0;
	let timer: ReturnType<typeof setInterval> | undefined;
	let phase: "ready" | "playing" | "paused" | "finished" = "ready";
	let ghostUntil = 0;
	let touchStart: Point | undefined;
	let disposed = false;

	const randomFood = (body: Point[]): Point => {
		const open: Point[] = [];
		for (let y = 0; y < SIZE; y++) {
			for (let x = 0; x < SIZE; x++) {
				if (!body.some((part) => part.x === x && part.y === y))
					open.push({ x, y });
			}
		}
		return open[Math.floor(Math.random() * open.length)] ?? { x: 0, y: 0 };
	};

	const draw = () => {
		const cell = canvas.width / SIZE;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = "rgba(119, 190, 224, .11)";
		for (let y = 0; y < SIZE; y++) {
			for (let x = 0; x < SIZE; x++) {
				if ((x + y) % 2 === 0) ctx.fillRect(x * cell, y * cell, cell, cell);
			}
		}
		ctx.fillStyle = "#f5b94f";
		ctx.shadowColor = "rgba(245, 185, 79, .8)";
		ctx.shadowBlur = 18;
		ctx.beginPath();
		ctx.arc(
			(food.x + 0.5) * cell,
			(food.y + 0.5) * cell,
			cell * 0.28,
			0,
			Math.PI * 2,
		);
		ctx.fill();
		ctx.shadowBlur = 0;
		snake.forEach((part, index) => {
			const inset = cell * 0.1;
			ctx.fillStyle = index === 0 ? "#2e87a9" : "#64b5cf";
			ctx.beginPath();
			ctx.roundRect(
				part.x * cell + inset,
				part.y * cell + inset,
				cell - inset * 2,
				cell - inset * 2,
				cell * 0.32,
			);
			ctx.fill();
		});
	};

	const complete = (won: boolean) => {
		if (phase === "finished") return;
		phase = "finished";
		if (timer) clearInterval(timer);
		timer = undefined;
		pauseButton.disabled = true;
		message.textContent = won ? "星轨已经点亮！" : "星光暂时熄灭了";
		submessage.textContent = won
			? `你收集了 ${score} 颗星光`
			: `收集到 ${score} 颗星光，再试一次吧`;
		startButton.textContent = "再走一趟";
		overlay.hidden = false;
		status.textContent = won ? "旅程完成" : "旅程结束";
		root.dispatchEvent(
			new CustomEvent("game:complete", {
				bubbles: true,
				detail: { id: "snake", score: Math.max(0, Math.floor(score)), won },
			}),
		);
	};

	const tick = () => {
		if (phase !== "playing") return;
		direction = queuedDirection;
		const vector = VECTORS[direction];
		const head = { x: snake[0].x + vector.x, y: snake[0].y + vector.y };
		steps++;
		const ghost = Date.now() < ghostUntil;
		if (ghost) {
			head.x = (head.x + SIZE) % SIZE;
			head.y = (head.y + SIZE) % SIZE;
		} else if (head.x < 0 || head.x >= SIZE || head.y < 0 || head.y >= SIZE) {
			stepsLabel.textContent = String(steps);
			complete(false);
			return;
		}
		const eating = head.x === food.x && head.y === food.y;
		const occupied = eating ? snake : snake.slice(0, -1);
		if (occupied.some((part) => part.x === head.x && part.y === head.y)) {
			stepsLabel.textContent = String(steps);
			complete(false);
			return;
		}
		snake.unshift(head);
		if (eating) {
			score++;
			food = randomFood(snake);
			if (score % 5 === 0) ghostUntil = Date.now() + 3000;
			if (score >= GOAL) {
				scoreLabel.textContent = String(score);
				stepsLabel.textContent = String(steps);
				draw();
				complete(true);
				return;
			}
		} else snake.pop();
		scoreLabel.textContent = String(score);
		stepsLabel.textContent = String(steps);
		status.textContent =
			Date.now() < ghostUntil ? "星轨穿墙中 ✦" : "追逐星光中";
		draw();
	};

	const begin = () => {
		if (phase === "playing") return;
		if (phase === "ready" || phase === "finished") {
			snake = [
				{ x: 5, y: 8 },
				{ x: 4, y: 8 },
				{ x: 3, y: 8 },
			];
			direction = "right";
			queuedDirection = "right";
			food = { x: 10, y: 8 };
			score = 0;
			steps = 0;
			ghostUntil = 0;
			scoreLabel.textContent = "0";
			stepsLabel.textContent = "0";
		}
		phase = "playing";
		overlay.hidden = true;
		pauseButton.disabled = false;
		pauseButton.textContent = "暂停";
		status.textContent = "追逐星光中";
		if (timer) clearInterval(timer);
		timer = setInterval(tick, SPEED);
		draw();
	};

	const pause = (automatic = false) => {
		if (phase !== "playing") return;
		phase = "paused";
		if (timer) clearInterval(timer);
		timer = undefined;
		pauseButton.textContent = "继续";
		status.textContent = automatic ? "切回页面后继续" : "旅程已暂停";
		message.textContent = automatic ? "页面暂时歇一歇" : "稍作停留";
		submessage.textContent = "准备好后，继续追逐星光";
		startButton.textContent = "继续旅程";
		overlay.hidden = false;
	};

	const steer = (next: Direction) => {
		if (phase !== "playing" || next === OPPOSITE[direction]) return;
		queuedDirection = next;
	};
	const onKey = (event: KeyboardEvent) => {
		if (
			phase !== "playing" ||
			(event.target instanceof Element &&
				event.target.closest("input,textarea,select,[contenteditable]"))
		)
			return;
		const keys: Record<string, Direction> = {
			ArrowUp: "up",
			ArrowDown: "down",
			ArrowLeft: "left",
			ArrowRight: "right",
			w: "up",
			s: "down",
			a: "left",
			d: "right",
		};
		const next = keys[event.key];
		if (next) {
			event.preventDefault();
			steer(next);
		} else if (
			event.key === " " &&
			!(
				event.target instanceof HTMLButtonElement &&
				!event.target.closest("[hidden]")
			)
		) {
			event.preventDefault();
			pause();
		}
	};
	const onVisibility = () => {
		if (document.hidden) pause(true);
	};
	const onTouchStart = (event: TouchEvent) => {
		const touch = event.changedTouches[0];
		if (touch) touchStart = { x: touch.clientX, y: touch.clientY };
	};
	const onTouchEnd = (event: TouchEvent) => {
		const touch = event.changedTouches[0];
		if (!touch || !touchStart) return;
		const dx = touch.clientX - touchStart.x;
		const dy = touch.clientY - touchStart.y;
		touchStart = undefined;
		if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
		steer(
			Math.abs(dx) > Math.abs(dy)
				? dx > 0
					? "right"
					: "left"
				: dy > 0
					? "down"
					: "up",
		);
	};
	const onPauseClick = () =>
		phase === "playing" ? pause() : phase === "paused" ? begin() : undefined;
	const onRestart = () => {
		phase = "ready";
		if (timer) clearInterval(timer);
		timer = undefined;
		message.textContent = "准备好追逐星光了吗？";
		submessage.textContent = "收集 15 颗星，点亮整条星轨";
		startButton.textContent = "开始旅程";
		overlay.hidden = false;
		pauseButton.disabled = true;
		pauseButton.textContent = "暂停";
		status.textContent = "等待出发";
		snake = [
			{ x: 5, y: 8 },
			{ x: 4, y: 8 },
			{ x: 3, y: 8 },
		];
		score = 0;
		steps = 0;
		food = { x: 10, y: 8 };
		scoreLabel.textContent = "0";
		stepsLabel.textContent = "0";
		draw();
	};
	startButton.addEventListener("click", begin);
	pauseButton.addEventListener("click", onPauseClick);
	game
		.querySelector<HTMLButtonElement>("[data-restart]")
		?.addEventListener("click", onRestart);
	game.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((button) => {
		button.addEventListener("click", () =>
			steer(button.dataset.dir as Direction),
		);
	});
	window.addEventListener("keydown", onKey);
	document.addEventListener("visibilitychange", onVisibility);
	canvas.addEventListener("touchstart", onTouchStart, { passive: true });
	canvas.addEventListener("touchend", onTouchEnd, { passive: true });
	draw();

	return () => {
		if (disposed) return;
		disposed = true;
		if (timer) clearInterval(timer);
		window.removeEventListener("keydown", onKey);
		document.removeEventListener("visibilitychange", onVisibility);
		canvas.removeEventListener("touchstart", onTouchStart);
		canvas.removeEventListener("touchend", onTouchEnd);
		root.replaceChildren();
	};
}
