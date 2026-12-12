import assert from "node:assert/strict";
import test from "node:test";
import { readRecord, record, unlocked } from "../src/lib/achievements/index.ts";
import { challenge } from "../src/games/registry.ts";

test("每日挑战根据本地日期轮换，最少步数与盘数一致", () => {
	const sizes = new Set();
	for (let day = 1; day <= 3; day++) {
		const today = challenge(new Date(2026, 11, day));
		assert.deepEqual(today, challenge(new Date(2026, 11, day, 23, 59)));
		assert.equal(today.goal, 2 ** today.size - 1);
		sizes.add(today.size);
	}
	assert.deepEqual(sizes, new Set([3, 4, 5]));
});

test("成绩幂等，损坏的存档和未知版本不被覆盖，写入失败时仍能玩", (context) => {
	const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	const data = new Map([
		["duke-blog:game:mines", "invalid"],
		["duke-blog:game:merge", '{"schemaVersion":99}'],
	]);
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: {
			getItem: (key) => data.get(key) ?? null,
			setItem(key, value) {
				if (key.endsWith(":snake")) throw new Error("quota");
				data.set(key, value);
			},
		},
	});
	context.after(() => {
		if (original) Object.defineProperty(globalThis, "localStorage", original);
		else Reflect.deleteProperty(globalThis, "localStorage");
	});
	const result = { id: "hanoi", score: 0, won: true, daily: 100 };
	assert.equal(record(result), true);
	record(result);
	record({ id: "hanoi", score: 3, won: true });
	assert.deepEqual(readRecord("hanoi"), { best: 0, won: true, daily: 100 });
	for (const id of ["snake", "mines", "merge"]) {
		assert.equal(record({ id, score: 15, won: true }), false);
		record({ id, score: 1, won: false });
		assert.equal(readRecord(id).best, 15);
	}
	assert.equal(data.get("duke-blog:game:mines"), "invalid");
	assert.equal(data.get("duke-blog:game:merge"), '{"schemaVersion":99}');
	const ids = ["hanoi", "merge", "snake", "mines"];
	assert.equal(unlocked(new Map(ids.map(id => [id, readRecord(id)]))).size, 6);
});
