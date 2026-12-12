type GlassSelectInstance = {
	wrapper: HTMLElement;
	trigger: HTMLButtonElement;
	menu: HTMLUListElement;
	close: () => void;
};

const activeInstances = new Set<GlassSelectInstance>();
let globalsBound = false;

function closeAllMenus(except?: GlassSelectInstance) {
	for (const inst of activeInstances) {
		if (inst !== except) inst.close();
	}
}

export function initGlassSelects() {
	if (typeof document === "undefined") return;

	if (!globalsBound) {
		globalsBound = true;
		document.addEventListener("click", (e) => {
			const target = e.target;
			if (!(target instanceof Node)) return;
			for (const inst of activeInstances) {
				if (inst.wrapper.contains(target) || inst.menu.contains(target)) {
					return;
				}
			}
			closeAllMenus();
		});
		window.addEventListener(
			"resize",
			() => closeAllMenus(),
			{ passive: true },
		);
		window.addEventListener(
			"scroll",
			(e) => {
				const target = e.target;
				if (target instanceof HTMLElement && target.classList.contains("glass-select__menu")) {
					return;
				}
				closeAllMenus();
			},
			{ passive: true, capture: true },
		);
		document.addEventListener("swup:content:replace", () => closeAllMenus());
	}

	const selects = document.querySelectorAll("select");
	selects.forEach((select) => {
		if (!(select instanceof HTMLSelectElement)) return;
		if (
			select.hidden ||
			select.hasAttribute("hidden") ||
			select.dataset.nativeSelect === "true" ||
			select.dataset.glassSelectEnhanced === "1"
		) {
			return;
		}

		select.dataset.glassSelectEnhanced = "1";

		const wrapper = document.createElement("div");
		wrapper.className = "glass-select";
		Array.from(select.classList).forEach((cls) => {
			if (cls && cls !== "glass-select__native") {
				wrapper.classList.add(cls);
			}
		});

		select.parentNode?.insertBefore(wrapper, select);
		wrapper.appendChild(select);
		select.classList.add("glass-select__native");

		const trigger = document.createElement("button");
		trigger.type = "button";
		trigger.className = "glass-select__trigger";
		trigger.setAttribute("aria-haspopup", "listbox");
		trigger.setAttribute("aria-expanded", "false");
		const ariaLabel = select.getAttribute("aria-label");
		if (ariaLabel) trigger.setAttribute("aria-label", ariaLabel);

		const labelSpan = document.createElement("span");
		labelSpan.className = "glass-select__label";

		const arrowSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		arrowSvg.setAttribute("class", "glass-select__arrow");
		arrowSvg.setAttribute("viewBox", "0 0 24 24");
		arrowSvg.setAttribute("width", "16");
		arrowSvg.setAttribute("height", "16");
		arrowSvg.setAttribute("aria-hidden", "true");
		arrowSvg.innerHTML = `<path fill="currentColor" d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>`;

		trigger.append(labelSpan, arrowSvg);
		wrapper.appendChild(trigger);

		const menu = document.createElement("ul");
		menu.className = "glass-select__menu glass-select__menu--portal";
		menu.setAttribute("role", "listbox");
		menu.hidden = true;

		let highlightedIndex = Math.max(0, select.selectedIndex);

		const updateLabel = () => {
			const selectedOpt = select.options[select.selectedIndex];
			labelSpan.textContent = selectedOpt ? selectedOpt.textContent : "";
		};

		const syncOptionStates = () => {
			const items = menu.querySelectorAll<HTMLLIElement>("[role='option']");
			items.forEach((el, i) => {
				const isSelected = i === select.selectedIndex;
				const isHighlighted = i === highlightedIndex;
				el.classList.toggle("is-selected", isSelected);
				el.classList.toggle("is-highlighted", isHighlighted);
				el.setAttribute("aria-selected", isSelected ? "true" : "false");
			});
		};

		const selectIndex = (idx: number) => {
			if (idx < 0 || idx >= select.options.length) return;
			select.selectedIndex = idx;
			select.value = select.options[idx].value;
			highlightedIndex = idx;
			updateLabel();
			syncOptionStates();
			select.dispatchEvent(new Event("input", { bubbles: true }));
			select.dispatchEvent(new Event("change", { bubbles: true }));
			closeMenu();
			trigger.focus();
		};

		const renderMenuOptions = () => {
			menu.replaceChildren();
			Array.from(select.options).forEach((opt, idx) => {
				const li = document.createElement("li");
				li.setAttribute("role", "option");
				li.className = "glass-select__option";
				li.dataset.value = opt.value;

				const textSpan = document.createElement("span");
				textSpan.textContent = opt.textContent;

				const checkSpan = document.createElement("span");
				checkSpan.className = "glass-select__check";
				checkSpan.setAttribute("aria-hidden", "true");
				checkSpan.textContent = "✓";

				li.append(textSpan, checkSpan);
				li.addEventListener("mouseenter", () => {
					highlightedIndex = idx;
					syncOptionStates();
				});
				li.addEventListener("click", (e) => {
					e.stopPropagation();
					selectIndex(idx);
				});
				menu.appendChild(li);
			});
			highlightedIndex = Math.max(0, select.selectedIndex);
			syncOptionStates();
		};

		const positionMenu = () => {
			const rect = trigger.getBoundingClientRect();
			const menuWidth = Math.max(rect.width, 156);
			const maxLeft = Math.max(8, window.innerWidth - menuWidth - 8);
			const left = Math.min(Math.max(8, rect.left), maxLeft);
			const spaceBelow = window.innerHeight - rect.bottom - 12;
			const estimatedHeight = Math.min(260, Math.max(44, select.options.length * 38 + 12));
			const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;

			wrapper.classList.toggle("is-up", openUp);
			menu.style.position = "fixed";
			menu.style.left = `${left}px`;
			menu.style.minWidth = `${menuWidth}px`;
			menu.style.maxWidth = `${Math.min(320, window.innerWidth - 16)}px`;
			menu.style.zIndex = "9999";

			if (openUp) {
				menu.style.top = "auto";
				menu.style.bottom = `${window.innerHeight - rect.top + 6}px`;
			} else {
				menu.style.bottom = "auto";
				menu.style.top = `${rect.bottom + 6}px`;
			}
		};

		const closeMenu = () => {
			wrapper.classList.remove("is-open", "is-up");
			trigger.setAttribute("aria-expanded", "false");
			menu.hidden = true;
			if (menu.parentElement === document.body) {
				menu.remove();
			}
		};

		const instance: GlassSelectInstance = {
			wrapper,
			trigger,
			menu,
			close: closeMenu,
		};
		activeInstances.add(instance);

		const openMenu = () => {
			closeAllMenus(instance);
			highlightedIndex = Math.max(0, select.selectedIndex);
			syncOptionStates();
			if (menu.parentElement !== document.body) {
				document.body.appendChild(menu);
			}
			positionMenu();
			wrapper.classList.add("is-open");
			trigger.setAttribute("aria-expanded", "true");
			menu.hidden = false;
		};

		updateLabel();
		renderMenuOptions();

		trigger.addEventListener("click", (e) => {
			e.stopPropagation();
			if (wrapper.classList.contains("is-open")) {
				closeMenu();
			} else {
				openMenu();
			}
		});

		trigger.addEventListener("keydown", (e) => {
			const count = select.options.length;
			if (!count) return;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				if (!wrapper.classList.contains("is-open")) {
					openMenu();
				}
				highlightedIndex = (highlightedIndex + 1) % count;
				syncOptionStates();
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				if (!wrapper.classList.contains("is-open")) {
					openMenu();
				}
				highlightedIndex = (highlightedIndex - 1 + count) % count;
				syncOptionStates();
			} else if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				if (!wrapper.classList.contains("is-open")) {
					openMenu();
				} else {
					selectIndex(highlightedIndex);
				}
			} else if (e.key === "Escape") {
				if (wrapper.classList.contains("is-open")) {
					e.preventDefault();
					e.stopPropagation();
					closeMenu();
				}
			}
		});

		select.addEventListener("change", () => {
			highlightedIndex = Math.max(0, select.selectedIndex);
			updateLabel();
			syncOptionStates();
		});

		const optionObserver = new MutationObserver(() => {
			renderMenuOptions();
			updateLabel();
		});
		optionObserver.observe(select, {
			childList: true,
			subtree: true,
			characterData: true,
		});
	});
}

if (typeof document !== "undefined") {
	const runInit = () => initGlassSelects();
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", runInit, { once: true });
	} else {
		runInit();
	}
	document.addEventListener("astro:page-load", runInit);
	document.addEventListener("swup:page:view", runInit);

	let timer: ReturnType<typeof setTimeout> | null = null;
	const bodyObserver = new MutationObserver((mutations) => {
		for (const m of mutations) {
			for (const node of m.addedNodes) {
				if (
					node instanceof HTMLElement &&
					!node.classList.contains("glass-select") &&
					!node.classList.contains("glass-select__menu") &&
					(node.tagName === "SELECT" || node.querySelector("select"))
				) {
					if (timer) clearTimeout(timer);
					timer = setTimeout(runInit, 40);
					return;
				}
			}
		}
	});
	bodyObserver.observe(document.body, { childList: true, subtree: true });
}
