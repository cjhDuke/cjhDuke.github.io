import assert from "node:assert/strict";
import test from "node:test";
import {
	discoveries,
	getIsland,
	reduceIsland,
	scenes,
	setFox,
	temporary,
	updateIsland,
} from "../src/lib/island/state.ts";

test("重复天空只计一次，摸头最多三次，隐藏不影响印章", () => {
	let state = getIsland();
	for (const scene of [...scenes, "day"])
		state = reduceIsland(state, { type: "sky", scene });
	assert.deepEqual(discoveries(state), [false, true, false]);
	for (let turn = 0; turn < 8; turn++)
		state = reduceIsland(state, { type: "pat" });
	state = reduceIsland(state, { type: "star" });
	state = reduceIsland(state, { type: "visible", value: false });
	assert.equal(state.pats, 3);
	assert.equal(state.skies.length, 4);
	assert.equal(state.visible, false);
	assert.deepEqual(discoveries(state), [true, true, true]);
});

test("遇到新版存档时不覆盖原内容，后续操作在内存中继续", (context) => {
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	const saved = '{"schemaVersion":2}';
	let writes = 0;
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: {
			getItem: () => saved,
			setItem: () => {
				writes++;
			},
		},
	});
	globalThis.window = new EventTarget();
	context.after(() => {
		Reflect.deleteProperty(globalThis, "window");
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});
	const events = [];
	window.addEventListener("island:change", (event) =>
		events.push(event.detail.unlocked),
	);
	setFox(false);
	updateIsland({ type: "star" });
	updateIsland({ type: "star" });
	assert.equal(temporary(), true);
	assert.equal(getIsland().visible, false);
	assert.equal(getIsland().starlight, true);
	assert.equal(writes, 0);
	assert.deepEqual(events, [-1, 2]);
});
