import "./style.css";

type Cell = {
	mine: boolean;
	open: boolean;
	flag: boolean;
	near: number;
};

const SIZE = 7;
const MINE_COUNT = 9;
const DIRECTIONS = [
	[-1, 0],
	[1, 0],
	[0, -1],
	[0, 1],
	[-1, -1],
	[-1, 1],
	[1, -1],
	[1, 1],
] as const;

function neighbors(index: number): number[] {
	const row = Math.floor(index / SIZE);
	const col = index % SIZE;
	return DIRECTIONS.flatMap(([dr, dc]) => {
		const nextRow = row + dr;
		const nextCol = col + dc;
		return nextRow >= 0 && nextRow < SIZE && nextCol >= 0 && nextCol < SIZE
			? [nextRow * SIZE + nextCol]
			: [];
	});
}

function createEmptyBoard(): Cell[] {
	return Array.from({ length: SIZE * SIZE }, () => ({
		mine: false,
		open: false,
		flag: false,
		near: 0,
	}));
}

function requireElement<T extends Element>(element: T | null): T {
	if (!element) throw new Error("云海探险介面初始化失败");
	return element;
}

function createBoard(first: number): Cell[] {
	const board = createEmptyBoard();
	const path: number[] = [];
	let row = 0;
	let col = Math.floor(Math.random() * SIZE);
	path.push(row * SIZE + col);
	while (row < SIZE - 1) {
		if (Math.random() < 0.45) {
			const directions = [col > 0 ? -1 : 0, col < SIZE - 1 ? 1 : 0].filter(
				Boolean,
			);
			if (directions.length)
				col += directions[Math.floor(Math.random() * directions.length)];
		}
		path.push(row * SIZE + col);
		row++;
		path.push(row * SIZE + col);
	}
	const safe = new Set([...path, first]);
	const candidates = board
		.map((_, index) => index)
		.filter((index) => !safe.has(index));
	for (let i = candidates.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[candidates[i], candidates[j]] = [candidates[j], candidates[i]];
	}
	for (const index of candidates.slice(0, MINE_COUNT)) board[index].mine = true;
	for (let index = 0; index < board.length; index++) {
		board[index].near = neighbors(index).filter(
			(next) => board[next].mine,
		).length;
	}
	return board;
}

export function mount(root: HTMLElement): () => void {
	const controller = new AbortController();
	const { signal } = controller;
	let board = createEmptyBoard();
	let started = false;
	let ended = false;
	let steps = 0;
	let safeOpened = 0;
	let flagMode = false;
	let message = "选一朵云落脚，寻找通往岛屿南端的航线。";

	root.innerHTML = `
		<section class="game-mines" aria-label="云海探险扫雷游戏">
			<header class="game-mines__header">
				<div><h2>云海探险</h2></div>
				<button class="game-mines__restart" type="button">重新起航</button>
			</header>
			<div class="game-mines__stats" aria-live="polite">
				<div><span>步数</span><strong data-steps>0</strong></div>
				<div><span>安全云格</span><strong data-score>0</strong></div>
				<div><span>风暴标记</span><strong data-flags>0 / ${MINE_COUNT}</strong></div>
			</div>
			<div class="game-mines__route" aria-hidden="true"><span>北岸</span><i></i><span>南岸</span></div>
			<div class="game-mines__board" role="grid" aria-label="七乘七云岛棋盘"></div>
			<div class="game-mines__actions">
				<button class="game-mines__flag" type="button" aria-pressed="false">⚑ 标记风暴</button>
				<p class="game-mines__message" aria-live="polite"></p>
			</div>
			<p class="game-mines__help">揭开安全云格，从顶行走到最底行。航线必须由已揭开的上下左右相邻云格连通；数字表示周围八格的风暴数。可切换标记模式，或长按云格标记。</p>
		</section>`;

	const game = requireElement(root.querySelector<HTMLElement>(".game-mines"));
	const grid = requireElement(
		game.querySelector<HTMLElement>(".game-mines__board"),
	);
	const stepsNode = requireElement(
		game.querySelector<HTMLElement>("[data-steps]"),
	);
	const scoreNode = requireElement(
		game.querySelector<HTMLElement>("[data-score]"),
	);
	const flagsNode = requireElement(
		game.querySelector<HTMLElement>("[data-flags]"),
	);
	const messageNode = requireElement(
		game.querySelector<HTMLElement>(".game-mines__message"),
	);
	const flagButton = requireElement(
		game.querySelector<HTMLButtonElement>(".game-mines__flag"),
	);
	let pressTimer: ReturnType<typeof setTimeout> | undefined;
	let longPressed = false;

	const isConnectedToSouth = (): boolean => {
		const seen = new Set<number>();
		const queue: number[] = [];
		for (let col = 0; col < SIZE; col++) {
			const index = col;
			if (board[index].open && !board[index].mine) {
				queue.push(index);
				seen.add(index);
			}
		}
		for (let cursor = 0; cursor < queue.length; cursor++) {
			const index = queue[cursor];
			if (Math.floor(index / SIZE) === SIZE - 1) return true;
			for (const next of neighbors(index).filter(
				(item) =>
					Math.abs(Math.floor(item / SIZE) - Math.floor(index / SIZE)) +
						Math.abs((item % SIZE) - (index % SIZE)) ===
					1,
			)) {
				if (!seen.has(next) && board[next].open && !board[next].mine) {
					seen.add(next);
					queue.push(next);
				}
			}
		}
		return false;
	};

	const finish = (won: boolean): void => {
		if (ended) return;
		ended = true;
		message = won
			? "航线接通！成功穿越云海。"
			: "遇上风暴了，再规划一条航线吧。";
		root.dispatchEvent(
			new CustomEvent("game:complete", {
				bubbles: true,
				detail: {
					id: "mines",
					score: Math.max(0, Math.floor(safeOpened)),
					won,
				},
			}),
		);
		render();
	};

	const reveal = (index: number): void => {
		if (ended || board[index].open || board[index].flag) return;
		if (!started) {
			const previous = board;
			board = createBoard(index);
			board.forEach((cell, position) => {
				cell.flag = previous[position].flag;
			});
			started = true;
		}
		steps++;
		if (board[index].mine) {
			board[index].open = true;
			message = "风暴击中了航船。";
			finish(false);
			return;
		}
		const queue = [index];
		for (let cursor = 0; cursor < queue.length; cursor++) {
			const current = queue[cursor];
			if (board[current].open || board[current].flag || board[current].mine)
				continue;
			board[current].open = true;
			safeOpened++;
			if (steps > 1 && board[current].near === 0) {
				for (const next of neighbors(current)) {
					if (!board[next].open && !board[next].flag && !board[next].mine)
						queue.push(next);
				}
			}
		}
		message = isConnectedToSouth()
			? "抵达南岸，航线已接通！"
			: "云路尚未接通，继续向南探索。";
		if (isConnectedToSouth()) finish(true);
		else render();
	};

	const toggleFlag = (index: number): void => {
		if (ended || board[index].open) return;
		if (
			!board[index].flag &&
			board.filter((cell) => cell.flag).length >= MINE_COUNT
		) {
			messageNode.textContent = "旗子已用完，请先移除一个标记。";
			return;
		}
		board[index].flag = !board[index].flag;
		message = board[index].flag ? "已标记风暴云。" : "已移除风暴标记。";
		render();
	};

	function render(): void {
		stepsNode.textContent = String(steps);
		scoreNode.textContent = String(safeOpened);
		flagsNode.textContent = `${board.filter((cell) => cell.flag).length} / ${MINE_COUNT}`;
		messageNode.textContent = message;
		grid.innerHTML = "";
		board.forEach((cell, index) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "game-mines__cell";
			button.setAttribute("role", "gridcell");
			button.setAttribute(
				"aria-label",
				cell.open
					? cell.mine
						? "风暴"
						: `安全云格${cell.near ? `，周围有${cell.near}个风暴` : "，周围安全"}`
					: cell.flag
						? "已标记的云格"
						: "未揭开的云格",
			);
			if (cell.open) {
				button.classList.add("is-open");
				button.textContent = cell.mine
					? "✹"
					: cell.near
						? String(cell.near)
						: "";
				if (cell.near) button.dataset.number = String(cell.near);
			} else if (cell.flag) {
				button.classList.add("is-flagged");
				button.textContent = "⚑";
			}
			button.disabled = ended || cell.open;
			button.addEventListener(
				"click",
				() => {
					if (longPressed) {
						longPressed = false;
						return;
					}
					if (flagMode) toggleFlag(index);
					else reveal(index);
				},
				{ signal },
			);
			button.addEventListener(
				"contextmenu",
				(event) => {
					event.preventDefault();
					toggleFlag(index);
				},
				{ signal },
			);
			button.addEventListener(
				"pointerdown",
				() => {
					longPressed = false;
					pressTimer = setTimeout(() => {
						longPressed = true;
						toggleFlag(index);
					}, 520);
				},
				{ signal },
			);
			for (const eventName of [
				"pointerup",
				"pointercancel",
				"pointerleave",
			] as const) {
				button.addEventListener(
					eventName,
					() => {
						if (pressTimer) clearTimeout(pressTimer);
					},
					{ signal },
				);
			}
			grid.append(button);
		});
	}

	requireElement(
		game.querySelector<HTMLButtonElement>(".game-mines__restart"),
	).addEventListener(
		"click",
		() => {
			board = createEmptyBoard();
			started = false;
			ended = false;
			steps = 0;
			safeOpened = 0;
			flagMode = false;
			flagButton.classList.remove("is-active");
			message = "选一朵云落脚，寻找通往岛屿南端的航线。";
			flagButton.setAttribute("aria-pressed", "false");
			render();
		},
		{ signal },
	);
	flagButton.addEventListener(
		"click",
		() => {
			flagMode = !flagMode;
			flagButton.setAttribute("aria-pressed", String(flagMode));
			flagButton.classList.toggle("is-active", flagMode);
			message = flagMode
				? "标记模式：选择云格插上风暴旗。"
				: "探索模式：选择云格揭开。";
			messageNode.textContent = message;
		},
		{ signal },
	);

	render();
	return () => {
		controller.abort();
		if (pressTimer) clearTimeout(pressTimer);
		root.replaceChildren();
	};
}
