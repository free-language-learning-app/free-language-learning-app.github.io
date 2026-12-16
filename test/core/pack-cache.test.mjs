// Tests for src/core/pack-cache.js (ARCHITECTURE §5.7 pack loading).
import assert from "node:assert/strict";
import { test } from "node:test";
import { createPackCache } from "../../src/core/pack-cache.js";

const es1 = { kind: "language", id: "es", url: "language/es.aaa.json" };
const es2 = { kind: "language", id: "es", url: "language/es.bbb.json" };
const de = { kind: "language", id: "de", url: "language/de.ccc.json" };

function counting() {
  const calls = [];
  const load = async (entry) => {
    calls.push(entry.url);
    return { url: entry.url };
  };
  return { calls, get: createPackCache(load) };
}

test("calls at the same time share one load", async () => {
  const { calls, get } = counting();
  const [a, b] = await Promise.all([get(es1), get(es1)]);
  assert.equal(a, b);
  assert.deepEqual(calls, [es1.url]);
});

test("a loaded pack is served from memory", async () => {
  const { calls, get } = counting();
  const first = await get(es1);
  assert.equal(await get(es1), first);
  assert.deepEqual(calls, [es1.url]);
});

test("different packs load separately", async () => {
  const { calls, get } = counting();
  await Promise.all([get(es1), get(de)]);
  assert.deepEqual(calls.sort(), [de.url, es1.url]);
});

test("a new version replaces the old one", async () => {
  const { calls, get } = counting();
  await get(es1);
  await get(es2);
  await get(es1);
  assert.deepEqual(calls, [es1.url, es2.url, es1.url]);
});

test("a failed load is forgotten, so a retry loads again", async () => {
  let fail = true;
  let count = 0;
  const get = createPackCache(async () => {
    count++;
    if (fail) throw new Error("offline");
    return "pack";
  });
  await assert.rejects(get(es1), /offline/);
  fail = false;
  assert.equal(await get(es1), "pack");
  assert.equal(count, 2);
});

test("a loader that throws synchronously still rejects", async () => {
  const get = createPackCache(() => {
    throw new Error("boom");
  });
  await assert.rejects(get(es1), /boom/);
});
