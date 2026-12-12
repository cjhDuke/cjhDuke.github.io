export function initGlassSelects() {
    if (typeof document === "undefined") return;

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

        // Create wrapper
        const wrapper = document.createElement("div");
        wrapper.className = "glass-select";

        // Copy sizing/layout classes from select
        const classListToCopy = Array.from(select.classList);
        classListToCopy.forEach((cls) => {
            if (cls && cls !== "glass-select__native") {
                wrapper.classList.add(cls);
            }
        });

        // Insert wrapper before select and move select inside
        select.parentNode?.insertBefore(wrapper, select);
        wrapper.appendChild(select);
        select.classList.add("glass-select__native");

        // Create trigger button
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "glass-select__trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");

        const labelSpan = document.createElement("span");
        labelSpan.className = "glass-select__label";
        
        const updateLabel = () => {
            const selectedOpt = select.options[select.selectedIndex];
            labelSpan.textContent = selectedOpt ? selectedOpt.textContent : "";
        };
        updateLabel();

        const arrowSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        arrowSvg.setAttribute("class", "glass-select__arrow");
        arrowSvg.setAttribute("viewBox", "0 0 24 24");
        arrowSvg.setAttribute("width", "16");
        arrowSvg.setAttribute("height", "16");
        arrowSvg.innerHTML = `<path fill="currentColor" d="M7 10l5 5 5-5z"/>`;

        trigger.appendChild(labelSpan);
        trigger.appendChild(arrowSvg);
        wrapper.appendChild(trigger);

        // Create options menu
        const menu = document.createElement("ul");
        menu.className = "glass-select__menu";
        menu.setAttribute("role", "listbox");
        menu.hidden = true;

        const renderMenuOptions = () => {
            menu.innerHTML = "";
            Array.from(select.options).forEach((opt, idx) => {
                const li = document.createElement("li");
                li.setAttribute("role", "option");
                li.className = "glass-select__option";
                if (opt.selected) {
                    li.classList.add("is-selected");
                    li.setAttribute("aria-selected", "true");
                } else {
                    li.setAttribute("aria-selected", "false");
                }
                li.dataset.value = opt.value;

                const textSpan = document.createElement("span");
                textSpan.textContent = opt.textContent;

                const checkSpan = document.createElement("span");
                checkSpan.className = "glass-select__check";
                checkSpan.setAttribute("aria-hidden", "true");
                checkSpan.textContent = "✓";

                li.appendChild(textSpan);
                li.appendChild(checkSpan);

                li.addEventListener("click", (e) => {
                    e.stopPropagation();
                    select.selectedIndex = idx;
                    select.value = opt.value;
                    updateLabel();
                    
                    // Dispatch events
                    select.dispatchEvent(new Event("input", { bubbles: true }));
                    select.dispatchEvent(new Event("change", { bubbles: true }));

                    // Update option active states in menu
                    menu.querySelectorAll("[role='option']").forEach((el, i) => {
                        if (i === idx) {
                            el.classList.add("is-selected");
                            el.setAttribute("aria-selected", "true");
                        } else {
                            el.classList.remove("is-selected");
                            el.setAttribute("aria-selected", "false");
                        }
                    });

                    closeMenu();
                    trigger.focus();
                });

                menu.appendChild(li);
            });
        };

        renderMenuOptions();
        wrapper.appendChild(menu);

        const openMenu = () => {
            // Close other open glass selects
            document.querySelectorAll(".glass-select.is-open").forEach((el) => {
                if (el !== wrapper) {
                    const instTrigger = el.querySelector(".glass-select__trigger");
                    const instMenu = el.querySelector(".glass-select__menu");
                    if (instTrigger && instMenu) {
                        el.classList.remove("is-open", "is-up");
                        instTrigger.setAttribute("aria-expanded", "false");
                        (instMenu as HTMLElement).hidden = true;
                    }
                }
            });

            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            if (spaceBelow < 220) {
                wrapper.classList.add("is-up");
            } else {
                wrapper.classList.remove("is-up");
            }

            wrapper.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
            menu.hidden = false;
        };

        const closeMenu = () => {
            wrapper.classList.remove("is-open", "is-up");
            trigger.setAttribute("aria-expanded", "false");
            menu.hidden = true;
        };

        trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            if (wrapper.classList.contains("is-open")) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Keyboard navigation
        trigger.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!wrapper.classList.contains("is-open")) {
                    openMenu();
                } else if (e.key === "Enter" || e.key === " ") {
                    closeMenu();
                }
            } else if (e.key === "Escape") {
                if (wrapper.classList.contains("is-open")) {
                    e.stopPropagation();
                    closeMenu();
                }
            }
        });

        // Listen to native select changes (e.g. from script / reset)
        select.addEventListener("change", () => {
            updateLabel();
            const currVal = select.value;
            menu.querySelectorAll("[role='option']").forEach((el) => {
                if (el instanceof HTMLElement) {
                    if (el.dataset.value === currVal) {
                        el.classList.add("is-selected");
                        el.setAttribute("aria-selected", "true");
                    } else {
                        el.classList.remove("is-selected");
                        el.setAttribute("aria-selected", "false");
                    }
                }
            });
        });

        // MutationObserver on native select for options changes
        const optionObserver = new MutationObserver(() => {
            renderMenuOptions();
            updateLabel();
        });
        optionObserver.observe(select, { childList: true, subtree: true, characterData: true });
    });
}

// Global click outside to close
if (typeof document !== "undefined") {
    document.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        if (!target.closest(".glass-select")) {
            document.querySelectorAll(".glass-select.is-open").forEach((el) => {
                el.classList.remove("is-open", "is-up");
                const tr = el.querySelector(".glass-select__trigger");
                const mn = el.querySelector(".glass-select__menu");
                if (tr) tr.setAttribute("aria-expanded", "false");
                if (mn) (mn as HTMLElement).hidden = true;
            });
        }
    });

    // Auto initialize on load and page transitions
    const runInit = () => initGlassSelects();
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", runInit);
    } else {
        runInit();
    }

    document.addEventListener("astro:page-load", runInit);
    document.addEventListener("swup:page:view", runInit);

    // MutationObserver for dynamically added selects
    let timeout: any = null;
    const bodyObserver = new MutationObserver((mutations) => {
        let hasNewSelect = false;
        for (const m of mutations) {
            if (m.addedNodes.length > 0) {
                for (const node of m.addedNodes) {
                    if (node instanceof HTMLElement) {
                        if (node.tagName === "SELECT" || node.querySelector("select")) {
                            hasNewSelect = true;
                            break;
                        }
                    }
                }
            }
            if (hasNewSelect) break;
        }
        if (hasNewSelect) {
            if (timeout) clearTimeout(timeout);
            timeout = setTimeout(() => {
                initGlassSelects();
            }, 50);
        }
    });

    bodyObserver.observe(document.body, { childList: true, subtree: true });
}
