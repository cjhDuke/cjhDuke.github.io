import "./style.css";

type Cell = number;

const SIZE = 5;
const MAX_MOVES = 36;

const POINTS = [0, 2, 4, 8, 16, 32, 64, 128, 256];

export function mount(root: HTMLElement): () => void {
	let board: Cell[] = [];
	let moves = 0;
	let score = 0;
	let focus = 12;
	let selected: number[] = [];
	let finished = false;
	let disposed = false;

	const shell = document.createElement("section");
	shell.className = "game-merge";
	shell.setAttribute("aria-label", "云朵工坊数字合并游戏");
	shell.innerHTML = `
		<header class="merge-head">
			<div><h2>云朵工坊</h2></div>
			<button class="merge-restart" type="button">重新开始</button>
		</header>
		<p class="merge-intro">点两次合成相邻的同级云朵，目标是 8 级彩虹云。每团 2 朵升一级，4 朵升两级，8 朵升三级，以此类推。每过 6 步，新云的等级会上升，最多提升四级。</p>
		<div class="merge-stats" aria-live="polite">
			<div><span>步数</span><strong class="merge-moves">0 / ${MAX_MOVES}</strong></div>
			<div><span>分数</span><strong class="merge-score">0</strong></div>
			<div><span>最高云阶</span><strong class="merge-best">1</strong></div>
		</div>
		<div class="merge-board" role="group" aria-label="5乘5云朵棋盘"></div>
		<p class="merge-message" aria-live="polite">点一朵云预览连通云团，再点一次合成。</p>
		<p class="merge-help">方向键移动 · Enter / 空格选择与合成 · 每团至少 2 朵</p>
	`;
	root.append(shell);

	const grid = shell.querySelector<HTMLDivElement>(".merge-board");
	function required(selector: string) {
		const node = shell.querySelector<HTMLElement>(selector);
		if (!node) throw new Error(selector);
		return node;
	}
	const movesLabel = required(".merge-moves");
	const scoreLabel = required(".merge-score");
	const bestLabel = required(".merge-best");
	const message = required(".merge-message");
	const restartButton =
		shell.querySelector<HTMLButtonElement>(".merge-restart");
	if (!grid || !restartButton) {
		throw new Error("云朵工坊界面初始化失败");
	}
	const cells: HTMLButtonElement[] = [];
	let completionSent = false;

	for (let i = 0; i < SIZE * SIZE; i++) {
		const cell = document.createElement("button");
		cell.type = "button";
		cell.className = "merge-cell";
		cell.dataset.index = String(i);
		cell.addEventListener("click", () => activate(i));
		grid.append(cell);
		cells.push(cell);
	}

	function randomTier(): number {
		return (
			1 + Math.min(4, Math.floor(moves / 6)) + Math.floor(Math.random() * 3)
		);
	}

	function connectedGroup(start: number): number[] {
		const tier = board[start];
		if (!tier) return [];
		const seen = new Set([start]);
		const queue = [start];
		for (let cursor = 0; cursor < queue.length; cursor++) {
			const index = queue[cursor];
			const row = Math.floor(index / SIZE);
			const col = index % SIZE;
			for (const next of [
				row > 0 ? index - SIZE : -1,
				row < SIZE - 1 ? index + SIZE : -1,
				col > 0 ? index - 1 : -1,
				col < SIZE - 1 ? index + 1 : -1,
			]) {
				if (next >= 0 && board[next] === tier && !seen.has(next)) {
					seen.add(next);
					queue.push(next);
				}
			}
		}
		return queue;
	}

	function hasMove(): boolean {
		return board.some(
			(tier, index) => tier > 0 && connectedGroup(index).length >= 2,
		);
	}

	function render(): void {
		const best = Math.max(...board);
		movesLabel.textContent = `${moves} / ${MAX_MOVES}`;
		scoreLabel.textContent = String(score);
		bestLabel.textContent = String(best || 1);
		cells.forEach((cell, index) => {
			const tier = board[index];
			cell.className = `merge-cell${tier ? ` tier-${tier}` : " is-empty"}${selected.includes(index) ? " is-selected" : ""}`;
			cell.textContent = tier === 8 ? "🌈" : String(tier);
			cell.setAttribute(
				"aria-label",
				tier
					? `第${index + 1}格，${tier}级云朵${selected.includes(index) ? "，已选中" : ""}`
					: `第${index + 1}格，空位`,
			);
			cell.tabIndex = index === focus ? 0 : -1;
			cell.disabled = finished;
		});
	}

	function finish(won: boolean): void {
		if (finished) return;
		finished = true;
		selected = [];
		message.textContent = won
			? `太棒了！彩虹云完成，得分 ${score}。`
			: `步数用完或云团无法合成，本局结束，得分 ${score}。`;
		message.classList.add("is-result");
		render();
		if (!completionSent) {
			completionSent = true;
			root.dispatchEvent(
				new CustomEvent("game:complete", {
					bubbles: true,
					detail: { id: "merge", score: Math.max(0, Math.floor(score)), won },
				}),
			);
		}
	}

	function activate(index: number): void {
		if (finished) return;
		focus = index;
		const group = connectedGroup(index);
		if (group.length < 2) {
			selected = [];
			message.textContent = "这朵云还没有同伴，试试相邻的同级云朵。";
			render();
			return;
		}
		const sameGroup =
			selected.length === group.length &&
			group.every((item) => selected.includes(item));
		if (!sameGroup) {
			selected = group;
			message.textContent = `找到 ${group.length} 朵同级云，再点一次这团即可合成。`;
			render();
			return;
		}

		const nextTier = Math.min(
			8,
			board[index] + Math.floor(Math.log2(group.length)),
		);
		board[index] = nextTier;
		for (const item of group) if (item !== index) board[item] = 0;
		for (let col = 0; col < SIZE; col++) {
			const stack = Array.from(
				{ length: SIZE },
				(_, row) => board[row * SIZE + col],
			).filter(Boolean);
			const padding = SIZE - stack.length;
			for (let row = 0; row < SIZE; row++)
				board[row * SIZE + col] =
					row < padding ? randomTier() : stack[row - padding];
		}
		moves++;
		score += POINTS[nextTier] * (group.length - 1);
		selected = [];
		if (nextTier >= 8) {
			render();
			finish(true);
			return;
		}
		message.textContent = `合成 ${nextTier} 级云朵！再找一团继续。`;
		render();
		if (moves >= MAX_MOVES || !hasMove()) finish(false);
	}

	function onKeyDown(event: KeyboardEvent): void {
		if (finished) return;
		const row = Math.floor(focus / SIZE);
		const col = focus % SIZE;
		const targets: Record<string, number> = {
			ArrowUp: row > 0 ? focus - SIZE : focus,
			ArrowDown: row < SIZE - 1 ? focus + SIZE : focus,
			ArrowLeft: col > 0 ? focus - 1 : focus,
			ArrowRight: col < SIZE - 1 ? focus + 1 : focus,
		};
		if (event.key in targets) {
			event.preventDefault();
			focus = targets[event.key];
			cells[focus].focus();
		} else if (
			(event.key === "Enter" || event.key === " ") &&
			cells.includes(document.activeElement as HTMLButtonElement)
		) {
			event.preventDefault();
			activate(focus);
		}
	}

	function restart(): void {
		moves = 0;
		board = Array.from({ length: SIZE * SIZE }, randomTier);
		while (!hasMove()) board = Array.from({ length: SIZE * SIZE }, randomTier);
		score = 0;
		focus = 12;
		selected = [];
		finished = false;
		completionSent = false;
		message.classList.remove("is-result");
		message.textContent = "点一朵云预览连通云团，再点一次合成。";
		render();
	}

	grid.addEventListener("keydown", onKeyDown);
	restartButton.addEventListener("click", restart);
	restart();

	return () => {
		if (disposed) return;
		disposed = true;
		grid.removeEventListener("keydown", onKeyDown);
		shell.remove();
		board = [];
		selected = [];
		cells.length = 0;
	};
}
