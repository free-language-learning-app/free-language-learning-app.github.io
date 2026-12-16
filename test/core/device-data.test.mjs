import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { eraseLearnerData, LEARNER_CACHES, requestPersistence } from "../../src/core/device-data.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const now = new Date("2026-12-16T10:00:00Z");
// The memory storage says persistent: false; these tests need a "real" one
const realStorage = () => ({ ...createMemoryStorage(), persistent: true });
const manager = ({ persisted = false, grant = true } = {}) => {
  const calls = { persist: 0 };
  return {
    calls,
    persisted: async () => persisted,
    persist: async () => {
      calls.persist += 1;
      return grant;
    },
  };
};

test("requestPersistence asks once and remembers the answer", async () => {
  const s = realStorage();
  await s.put("meta", "db", { dbVersion: 1 });
  const m = manager({ grant: false });
  assert.equal(await requestPersistence(s, m, now), "denied");
  assert.deepEqual(await s.get("meta", "db"), {
    dbVersion: 1,
    persistAskedAt: "2026-12-16T10:00:00.000Z",
    persisted: false,
  });
  assert.equal(await requestPersistence(s, m, now), "asked");
  assert.equal(m.calls.persist, 1);
});

test("requestPersistence: granted, already persisted, unsupported, memory fallback", async () => {
  assert.equal(await requestPersistence(realStorage(), manager(), now), "granted");
  const already = manager({ persisted: true });
  assert.equal(await requestPersistence(realStorage(), already, now), "granted");
  assert.equal(already.calls.persist, 0);
  assert.equal(await requestPersistence(realStorage(), undefined, now), "unsupported");
  assert.equal(await requestPersistence(realStorage(), {}, now), "unsupported");
  const memory = manager();
  assert.equal(await requestPersistence(createMemoryStorage(), memory, now), "unavailable");
  assert.equal(memory.calls.persist, 0);
});

test("eraseLearnerData clears every store and the pack cache", async () => {
  const s = createMemoryStorage();
  await s.put("settings", "me", { theme: "dark" });
  await s.put("progress", "es/hola", { box: 3 });
  const deleted = [];
  await eraseLearnerData(s, { delete: async (name) => deleted.push(name) });
  assert.equal(await s.get("settings", "me"), undefined);
  assert.deepEqual(await s.getAll("progress"), []);
  assert.deepEqual(deleted, ["flla-packs"]);
  // Without CacheStorage (old browser, insecure context) the stores are still cleared
  await eraseLearnerData(s, undefined);
});

test("eraseLearnerData clears the stores even if the cache fails, then reports it", async () => {
  const s = createMemoryStorage();
  await s.put("days", "2026-12-16", { xp: 10 });
  await assert.rejects(
    eraseLearnerData(s, {
      delete: async () => {
        throw new Error("cache broken");
      },
    }),
    /cache broken/,
  );
  assert.deepEqual(await s.getAll("days"), []);
});

test("LEARNER_CACHES matches the pack cache of the service worker", async () => {
  const sw = await readFile(new URL("../../src/sw.js", import.meta.url), "utf8");
  for (const name of LEARNER_CACHES) assert.match(sw, new RegExp(`"${name}"`));
});
