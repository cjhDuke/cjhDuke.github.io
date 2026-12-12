import {
	badges,
	type Result,
	readRecord,
	record,
	unlocked,
} from "@/lib/achievements";
import { challenge, games } from "./registry";

export function start(host: HTMLElement) {
	const game = games.find((item) => item.id === host.dataset.game);
	const board = host.querySelector<HTMLElement>("[data-board]");
	const message = host.querySelector<HTMLElement>("[data-notice]");
	const today = challenge();
	let active = true;
	let dispose: (() => void) | undefined;
	function refresh() {
		const records = new Map(
			games.map(({ id }) => [id, readRecord(id)] as const),
		);
		const earned = unlocked(records);
		for (const badge of host.querySelectorAll<HTMLElement>("[data-badge]")) {
			const open = earned.has(badge.dataset.badge ?? "");
			badge.classList.toggle("earned", open);
			const caption = badge.querySelector("small");
			if (caption) caption.textContent = open ? "已解锁" : "未解锁";
		}
		for (const item of host.querySelectorAll<HTMLElement>("[data-best]")) {
			const id = item.dataset.best ?? "";
			const result = records.get(id);
			if (id === "hanoi" && result?.best === 0) {
				item.textContent = "已通关 · 最优解";
				continue;
			}
			item.textContent = result
				? (result.won ? "已通关 · " : "") +
					(id === "hanoi" ? "最佳超出最少步数 " : "最佳 ") +
					result.best +
					(id === "hanoi"
						? " 步"
						: id === "snake"
							? " 星"
							: id === "mines"
								? " 格"
								: " 分")
				: "尚无记录";
		}
		const counter = host.querySelector("[data-count]");
		if (counter) counter.textContent = `${earned.size} / ${badges.length}`;
		const daily = host.querySelector("[data-daily]");
		if (daily)
			daily.textContent =
				(records.get("hanoi")?.daily === today.day ? "今日已达成 · " : "") +
				today.size +
				" 个圆盘，能用 " +
				today.goal +
				" 步把塔搬到右边吗？";
		return earned;
	}
	let earned = refresh();
	function complete(event: Event) {
		const result = (event as CustomEvent<Result>).detail;
		if (
			!game ||
			game.id !== result?.id ||
			!Number.isSafeInteger(result.score) ||
			result.score < 0 ||
			typeof result.won !== "boolean"
		)
			return;
		const saved = record(result);
		const current = refresh();
		const names = badges
			.filter((badge) => current.has(badge.id) && !earned.has(badge.id))
			.map((badge) => badge.title);
		earned = current;
		if (message)
			message.textContent =
				(names.length ? `解锁成就 · ${names.join("、")}` : "本局已结算") +
				(saved ? "" : " · 存档不可用，仅本次浏览有效");
	}
	function clearNotice(event: Event) {
		if (
			message &&
			event.target instanceof Element &&
			event.target.closest(
				".merge-restart,.game-mines__restart,[data-restart],[data-start]",
			)
		)
			message.textContent = "";
	}
	host.addEventListener("click", clearNotice);
	host.addEventListener("game:complete", complete);
	if (game && board)
		game
			.load()
			.then((module) => {
				if (!active) return;
				board.replaceChildren();
				dispose = module.mount(board);
			})
			.catch(() => {
				if (active) board.textContent = "游戏未能加载，请刷新重试。";
			});
	return () => {
		active = false;
		host.removeEventListener("click", clearNotice);
		host.removeEventListener("game:complete", complete);
		dispose?.();
	};
}
