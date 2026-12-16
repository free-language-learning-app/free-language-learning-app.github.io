// Tests for src/core/storage/migrate.js (ARCHITECTURE §7): dbVersion, step order, resume, newer data.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createMemoryStorage } from "../../src/core/storage/memory.js";
import { CURRENT_DB_VERSION, MIGRATIONS, migrateStorage } from "../../src/core/storage/migrate.js";
import { META_KEY } from "../../src/core/storage/stores.js";

const meta = (s) => s.get("meta", META_KEY);

// Step 2 renames progress field `r` to `right`; idempotent, as every step must be
const renameRight = {
  version: 2,
  migrate: async (s) => {
    for (const { key, value } of await s.getAll("progress")) {
      if (!("r" in value)) continue;
      const { r, ...rest } = value;
      await s.put("progress", key, { ...rest, right: r });
    }
  },
};
const steps = [MIGRATIONS[0], renameRight];

test("shipped migrations are numbered 1..n", () => {
  assert.equal(CURRENT_DB_VERSION, MIGRATIONS.length);
  for (const [i, step] of MIGRATIONS.entries()) assert.equal(step.version, i + 1);
});

test("fresh storage gets the current dbVersion", async () => {
  const s = createMemoryStorage();
  assert.deepEqual(await migrateStorage(s), { from: 0, to: CURRENT_DB_VERSION, newer: false });
  assert.deepEqual(await meta(s), { dbVersion: CURRENT_DB_VERSION });
});

test("data from before dbVersion keeps its meta fields and learner data", async () => {
  const s = createMemoryStorage();
  await s.put("meta", META_KEY, { lastBackup: "2026-12-01T00:00:00.000Z", persisted: true });
  await s.put("progress", "es/hola", { box: 2 });
  await migrateStorage(s);
  assert.deepEqual(await meta(s), {
    lastBackup: "2026-12-01T00:00:00.000Z",
    persisted: true,
    dbVersion: CURRENT_DB_VERSION,
  });
  assert.deepEqual(await s.get("progress", "es/hola"), { box: 2 });
});

test("current data is left alone", async () => {
  const s = createMemoryStorage();
  await migrateStorage(s);
  let calls = 0;
  const spy = [{ version: 1, migrate: async () => calls++ }];
  assert.deepEqual(await migrateStorage(s, spy), { from: 1, to: 1, newer: false });
  assert.equal(calls, 0);
});

test("missing steps run in order and transform the data", async () => {
  const s = createMemoryStorage();
  await s.put("meta", META_KEY, { dbVersion: 1 });
  await s.put("progress", "es/hola", { box: 1, r: 3 });
  await s.put("progress", "es/adios", { box: 2, right: 1 });
  assert.deepEqual(await migrateStorage(s, steps), { from: 1, to: 2, newer: false });
  assert.deepEqual(await s.get("progress", "es/hola"), { box: 1, right: 3 });
  assert.deepEqual(await s.get("progress", "es/adios"), { box: 2, right: 1 });
  assert.equal((await meta(s)).dbVersion, 2);
});

test("an interrupted run resumes at the failed step", async () => {
  const s = createMemoryStorage();
  const order = [];
  let fail = true;
  const flaky = [
    { version: 1, migrate: async () => order.push(1) },
    {
      version: 2,
      migrate: async () => {
        order.push(2);
        if (fail) throw new Error("tab closed");
      },
    },
  ];
  await assert.rejects(migrateStorage(s, flaky), /tab closed/);
  assert.equal((await meta(s)).dbVersion, 1);
  fail = false;
  assert.deepEqual(await migrateStorage(s, flaky), { from: 1, to: 2, newer: false });
  assert.deepEqual(order, [1, 2, 2]);
});

test("data from a newer app version is not touched", async () => {
  const s = createMemoryStorage();
  await s.put("meta", META_KEY, { dbVersion: 99 });
  assert.deepEqual(await migrateStorage(s), { from: 99, to: 99, newer: true });
  assert.deepEqual(await meta(s), { dbVersion: 99 });
});

test("a broken dbVersion counts as 0", async () => {
  for (const bad of ["2", -1, 1.5, null]) {
    const s = createMemoryStorage();
    await s.put("meta", META_KEY, { dbVersion: bad });
    assert.equal((await migrateStorage(s, steps)).from, 0, JSON.stringify(bad));
    assert.equal((await meta(s)).dbVersion, 2);
  }
});

test("a gap in the step list is a programming error", async () => {
  await assert.rejects(
    migrateStorage(createMemoryStorage(), [{ version: 2, migrate: async () => {} }]),
    /expected 1/,
  );
});
