import "./style.css";

export interface TerminalAPI {
	pages: { name: string; path: string; key: string }[];
	posts: { title: string; path: string }[];
	navigate: (path: string) => void;
	pet: (action: "show" | "hide" | "greet") => string;
	secret: () => string;
	status: () => string;
}

const COMMANDS = [
	"help",
	"ls",
	"go",
	"find",
	"random",
	"pet",
	"status",
	"clear",
	"exit",
];
const HINTS = ["help", "ls", "find ", "random", "pet greet", "status"];

export function mount(dialog: HTMLDialogElement, api: TerminalAPI): () => void {
	dialog.innerHTML = `
		<section class="island-terminal__window" aria-label="站内命令终端">
			<header class="island-terminal__header">
				<div class="island-terminal__lights" aria-hidden="true"><i></i><i></i><i></i></div>
				<strong>岛屿终端 <span>仅限站内</span></strong>
				<button class="island-terminal__close" type="button" aria-label="关闭终端">×</button>
			</header>
			<div class="island-terminal__body">
				<p class="island-terminal__welcome">输入 <code>help</code> 查看命令，或用 <code>go lab</code> 打开实验室。</p>
				<div class="island-terminal__output" aria-live="polite" aria-relevant="additions"></div>
				<form class="island-terminal__form" autocomplete="off">
					<label for="island-terminal-input"><span aria-hidden="true">›</span><span class="island-terminal__sr">输入命令</span></label>
					<input id="island-terminal-input" name="command" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="试试 help" aria-label="输入站内命令" />
				</form>
				<nav class="island-terminal__hints" aria-label="常用命令"></nav>
			</div>
		</section>`;

	const input = dialog.querySelector<HTMLInputElement>("input");
	const output = dialog.querySelector<HTMLElement>(".island-terminal__output");
	const form = dialog.querySelector<HTMLFormElement>("form");
	const hints = dialog.querySelector<HTMLElement>(".island-terminal__hints");
	const close = dialog.querySelector<HTMLButtonElement>(
		".island-terminal__close",
	);
	if (!input || !output || !form || !hints || !close) return () => {};

	const history: string[] = [];
	let historyIndex = 0;
	let disposed = false;
	const focusInput = () => {
		if (!disposed && dialog.open) input.focus({ preventScroll: true });
	};
	const appendLine = (text: string, className = "") => {
		const line = document.createElement("p");
		line.className = `island-terminal__line ${className}`.trim();
		line.textContent = text;
		output.append(line);
	};
	const addLink = (label: string, path: string) => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "island-terminal__link";
		button.textContent = label;
		button.addEventListener("click", () => api.navigate(path));
		output.append(button);
	};
	const addHint = (command: string) => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "island-terminal__hint";
		button.textContent = command || "find…";
		button.addEventListener("click", () => {
			if (command.trim() === command) {
				input.value = command;
				form.requestSubmit();
				input.focus();
				return;
			}
			input.value = command;
			input.focus();
			input.setSelectionRange(command.length, command.length);
		});
		hints.append(button);
	};
	const renderHints = () => {
		hints.replaceChildren();
		for (const hint of HINTS) addHint(hint);
	};
	const clearOutput = () => output.replaceChildren();
	const run = (raw: string) => {
		const commandLine = raw.trim();
		if (!commandLine) return;
		appendLine(`› ${commandLine}`, "island-terminal__command");
		const [command = "", ...args] = commandLine.split(/\s+/u);
		const argument = args.join(" ").trim();
		switch (command.toLocaleLowerCase()) {
			case "help":
				appendLine(
					"可用命令：help · ls · go <页面名或代号> · find <关键词> · random · pet <show|hide|greet> · status · clear · exit",
				);
				appendLine(
					"小提示：按 ↑↓ 浏览历史，按 Tab 补全命令；还有一条藏起来的星光。",
					"island-terminal__muted",
				);
				break;
			case "ls":
				if (!api.pages.length) appendLine("这里暂时没有可列出的页面。");
				for (const page of api.pages)
					addLink(`${page.name}  ·  ${page.key}`, page.path);
				break;
			case "go": {
				const query = argument.toLocaleLowerCase();
				const page = api.pages.find(
					(item) =>
						item.key.toLocaleLowerCase() === query ||
						item.name.toLocaleLowerCase() === query,
				);
				if (page) api.navigate(page.path);
				else
					appendLine(
						argument
							? `没有找到页面「${argument}」。试试 ls 查看目录。`
							: "用法：go <页面名或代号>",
					);
				break;
			}
			case "find": {
				if (!argument) {
					appendLine("用法：find <关键词>");
					break;
				}
				const query = argument.toLocaleLowerCase();
				const matches = api.posts.filter((post) =>
					post.title.toLocaleLowerCase().includes(query),
				);
				appendLine(
					matches.length
						? `找到 ${matches.length} 篇文章：`
						: `没有找到包含「${argument}」的文章。`,
				);
				for (const post of matches.slice(0, 12)) addLink(post.title, post.path);
				if (matches.length > 12)
					appendLine(
						`另有 ${matches.length - 12} 篇结果未显示。`,
						"island-terminal__muted",
					);
				break;
			}
			case "random": {
				const posts = api.posts;
				const post = posts[Math.floor(Math.random() * posts.length)];
				if (post) addLink(`为你拾起一篇：${post.title} →`, post.path);
				else appendLine("暂时没有可探索的文章。");
				break;
			}
			case "pet":
				if (argument === "show" || argument === "hide" || argument === "greet")
					appendLine(api.pet(argument));
				else appendLine("用法：pet <show|hide|greet>");
				break;
			case "status":
				appendLine(api.status());
				break;
			case "clear":
				clearOutput();
				break;
			case "exit":
				dialog.close();
				break;
			case "starlight":
				appendLine(api.secret(), "island-terminal__secret");
				break;
			default:
				appendLine(`暂不认识「${command}」。输入 help 查看可用命令。`);
		}
	};

	const onSubmit = (event: SubmitEvent) => {
		event.preventDefault();
		const value = input.value.trim();
		if (value) {
			history.push(value);
			if (history.length > 80) history.shift();
			historyIndex = history.length;
			run(value);
		}
		input.value = "";
		while (output.childElementCount > 150) output.firstElementChild?.remove();
		output.scrollTop = output.scrollHeight;
	};
	const onKeyDown = (event: KeyboardEvent) => {
		if (event.isComposing) return;
		if (
			event.key === "ArrowUp" &&
			input.selectionStart === input.value.length
		) {
			event.preventDefault();
			historyIndex = Math.max(0, historyIndex - 1);
			input.value = history[historyIndex] ?? "";
		} else if (
			event.key === "ArrowDown" &&
			input.selectionStart === input.value.length
		) {
			event.preventDefault();
			historyIndex = Math.min(history.length, historyIndex + 1);
			input.value = history[historyIndex] ?? "";
		} else if (
			event.key === "Tab" &&
			!event.shiftKey &&
			input.value.trim() &&
			!input.value.includes(" ")
		) {
			event.preventDefault();
			const current = input.value.trim().toLocaleLowerCase();
			const candidates = COMMANDS.filter((item) => item.startsWith(current));
			if (candidates.length === 1) input.value = `${candidates[0]} `;
			else if (candidates.length > 1)
				appendLine(candidates.join("    "), "island-terminal__muted");
		}
	};
	const onDialogKeyDown = (event: KeyboardEvent) => {
		if (event.key === "Escape") return;
		if (
			event.key.length === 1 &&
			!event.ctrlKey &&
			!event.metaKey &&
			!event.altKey &&
			!dialog.contains(document.activeElement)
		)
			focusInput();
	};
	const onClose = () => {
		input.value = "";
	};
	form.addEventListener("submit", onSubmit);
	input.addEventListener("keydown", onKeyDown);
	dialog.addEventListener("keydown", onDialogKeyDown);
	dialog.addEventListener("close", onClose);
	close.addEventListener("click", () => dialog.close());
	renderHints();
	requestAnimationFrame(focusInput);

	return () => {
		disposed = true;
		form.removeEventListener("submit", onSubmit);
		input.removeEventListener("keydown", onKeyDown);
		dialog.removeEventListener("keydown", onDialogKeyDown);
		dialog.removeEventListener("close", onClose);
		dialog.replaceChildren();
	};
}
