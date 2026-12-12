import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(
	new URL("../src/lib/world/visits.ts", import.meta.url),
	"utf8",
);
const key = source.match(/const visitsKey = "([^"]+)"/)?.[1];
assert.ok(key);
let testModule = 0;
const loadVisits = () =>
	import(`../src/lib/world/visits.ts?test=${testModule++}`);

test("records island visits once and returns copies", async (context) => {
	const { islandIds, readVisits, temporaryVisits, visit } = await loadVisits();
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	const store = new Map();
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: {
			getItem: (name) => store.get(name) ?? null,
			setItem: (name, value) => store.set(name, value),
		},
	});
	globalThis.window = new EventTarget();
	context.after(() => {
		Reflect.deleteProperty(globalThis, "window");
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});

	assert.deepEqual(islandIds, ["archive", "home", "play", "lab", "graph"]);
	assert.deepEqual(readVisits(), []);
	assert.deepEqual(visit("home"), ["home"]);
	assert.deepEqual(visit("home"), ["home"]);
	assert.deepEqual(visit("graph"), ["home", "graph"]);
	const saved = JSON.parse(store.get(key));
	assert.equal(saved.schemaVersion, 1);
	assert.deepEqual(saved.data.visits, ["home", "graph"]);
	const copy = readVisits();
	copy.push("lab");
	assert.deepEqual(readVisits(), ["home", "graph"]);
	assert.equal(temporaryVisits(), false);
});

test("deduplicates valid data and falls back without overwriting invalid or newer saves", async (context) => {
	const { readVisits, temporaryVisits, visit } = await loadVisits();
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	let saved = JSON.stringify({
		schemaVersion: 1,
		data: { visits: ["lab", "lab", "home"] },
	});
	let writes = 0;
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: {
			getItem: () => saved,
			setItem: (_name, value) => {
				writes++;
				saved = value;
			},
		},
	});
	globalThis.window = new EventTarget();
	context.after(() => {
		Reflect.deleteProperty(globalThis, "window");
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});
	assert.deepEqual(readVisits(), ["lab", "home"]);
	assert.equal(temporaryVisits(), false);

	for (const damaged of [
		"not json",
		JSON.stringify({ schemaVersion: 1, data: { visits: ["unknown"] } }),
		JSON.stringify({ schemaVersion: 2, data: { visits: ["lab"] } }),
	]) {
		saved = damaged;
		assert.deepEqual(visit("archive"), ["archive"]);
		assert.equal(temporaryVisits(), true);
		assert.equal(saved, damaged);
		assert.equal(writes, 0);
	}
});

test("uses memory when storage is disabled", async (context) => {
	const { temporaryVisits, visit } = await loadVisits();
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		get() {
			throw new Error("storage disabled");
		},
	});
	globalThis.window = new EventTarget();
	context.after(() => {
		Reflect.deleteProperty(globalThis, "window");
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});
	assert.deepEqual(visit("play"), ["play"]);
	assert.deepEqual(visit("lab"), ["play", "lab"]);
	assert.equal(temporaryVisits(), true);
});
