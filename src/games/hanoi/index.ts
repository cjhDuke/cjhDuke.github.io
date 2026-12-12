import { challenge } from "../registry";
import "./style.css";

export function mount(root: HTMLElement) {
	const today = challenge();
	let size = today.size;
	let steps = 0;
	let selected = -1;
	let finished = false;
	let towers: number[][] = [];
	root.innerHTML = `<div class="hanoi">
 <div class="hanoi-controls">
 <label>难度 <select>${[3, 4, 5, 6].map((count) => `<option value="${count}">${count} 层${count === today.size ? " · 今日挑战" : ""}</option>`).join("")}</select></label>
 <span></span><button type="button">重新开始</button></div>
 <p>先选起点，再选终点。一次只能搬最上面的一片，大盘不能压小盘。</p>
 <div class="towers">${["左", "中", "右"].map((label, index) => `<button type="button" data-pole="${index}"><i></i><b>${label}${index === 2 ? " · 终点" : ""}</b></button>`).join("")}</div>
 <strong role="status"></strong>
 <details><summary>为什么最少要走这么多步？</summary>先把上面的圆盘搬到中柱，再把最大的圆盘搬到右柱，最后把中柱上的塔搬到右柱。每增加一层，最少步数就翻倍再加一。用这个方法，四层需要 15 步。</details></div>`;
	function required<Tag extends keyof HTMLElementTagNameMap>(
		element: HTMLElement,
		tag: Tag,
	) {
		const node = element.querySelector(tag);
		if (!node) throw new Error(tag);
		return node;
	}
	const controls = required(root, "select");
	const poles = Array.from(
		root.querySelectorAll<HTMLButtonElement>("[data-pole]"),
	);
	const status = required(root, "strong");
	controls.value = String(size);
	function draw(note: string) {
		required(root, "span").textContent =
			`${steps} 步 · 最少 ${2 ** size - 1} 步`;
		for (const [index, pole] of poles.entries()) {
			pole.setAttribute("aria-pressed", String(index === selected));
			pole.setAttribute(
				"aria-label",
				["左", "中", "右"][index] +
					"柱，从下到上 " +
					(towers[index].join("、") || "空"),
			);
			required(pole, "i").innerHTML = towers[index]
				.map(
					(disk) =>
						`<em style="width:${25 + (disk * 68) / size}%;background:${["", "#ffc16a", "#75d8c4", "#67b8f0", "#aa9bea", "#f299a8", "#85c376"][disk]}">${disk}</em>`,
				)
				.join("");
		}
		status.textContent = note;
	}
	function reset() {
		size = Number(controls.value);
		selected = -1;
		steps = 0;
		finished = false;
		towers = [Array.from({ length: size }, (_, index) => size - index), [], []];
		const notice = root.parentElement?.querySelector("[data-notice]");
		if (notice) notice.textContent = "";
		draw("把整座塔搬到最右边。");
	}
	function choose(index: number) {
		if (finished) return;
		const target = towers[index];
		if (selected === index) {
			selected = -1;
			draw("已取消选择。");
			return;
		}
		if (selected < 0) {
			if (!target.length) {
				draw("请先选有圆盘的柱子。");
				return;
			}
			selected = index;
			draw("选择要放下圆盘的柱子。");
			return;
		}
		const origin = towers[selected];
		if (
			target.length &&
			target[target.length - 1] < origin[origin.length - 1]
		) {
			draw("大盘不能压在小盘上，请换一根柱子。");
			return;
		}
		const disk = origin.pop();
		if (disk === undefined) return;
		target.push(disk);
		steps++;
		selected = -1;
		finished = towers[2].length === size;
		const perfect = steps === 2 ** size - 1;
		draw(
			finished
				? perfect
					? "漂亮！刚好是最少步数。"
					: "搬塔成功！再试试更少的步数。"
				: "继续搬到最右边。",
		);
		if (finished)
			root.dispatchEvent(
				new CustomEvent("game:complete", {
					bubbles: true,
					detail: {
						id: "hanoi",
						score: steps - (2 ** size - 1),
						won: true,
						daily: perfect && size === today.size ? today.day : undefined,
					},
				}),
			);
	}
	controls.onchange = reset;
	required(root, "button").onclick = reset;
	for (const [index, pole] of poles.entries())
		pole.onclick = () => choose(index);
	reset();
	return () => root.replaceChildren();
}
