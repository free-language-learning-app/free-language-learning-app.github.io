// Tests for src/core/storage/memory.js and src/core/settings.js (ARCHITECTURE §7). idb.js has the same
// interface and is checked in the browser by scripts/agent/e2e-sw.mjs (settings survive a reload).
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_SETTINGS, loadSettings, normalizeSettings, saveSettings } from "../../src/core/settings.js";
import { openIdbStorage } from "../../src/core/storage/idb.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";
import { DB_VERSION, STORES } from "../../src/core/storage/stores.js";

test("memory storage: put, get, getAll, delete, clear", async () => {
  const s = createMemoryStorage();
  assert.equal(await s.get("settings", "me"), undefined);
  await s.put("progress", "es/hola", { box: 1 });
  await s.put("progress", "es/adios", { box: 2 });
  assert.deepEqual(await s.get("progress", "es/hola"), { box: 1 });
  assert.deepEqual(await s.getAll("progress"), [
    { key: "es/hola", value: { box: 1 } },
    { key: "es/adios", value: { box: 2 } },
  ]);
  await s.delete("progress", "es/hola");
  assert.deepEqual(await s.getAll("progress"), [{ key: "es/adios", value: { box: 2 } }]);
  await s.put("days", "2026-12-16", { xp: 5 });
  await s.clear();
  assert.deepEqual(await s.getAll("progress"), []);
  assert.deepEqual(await s.getAll("days"), []);
});

test("memory storage copies values in and out, like IndexedDB", async () => {
  const s = createMemoryStorage();
  const value = { box: 1 };
  await s.put("progress", "a", value);
  value.box = 9;
  const read = await s.get("progress", "a");
  read.box = 7;
  assert.deepEqual(await s.get("progress", "a"), { box: 1 });
});

test("memory storage rejects unknown stores", async () => {
  await assert.rejects(createMemoryStorage().get("nope", "x"), /unknown store: nope/);
});

test("stores match ARCHITECTURE §7", () => {
  assert.equal(DB_VERSION, 2);
  assert.deepEqual(STORES, ["settings", "courses", "progress", "days", "rewards", "notes", "packs", "meta"]);
});

test("idb storage fails cleanly without IndexedDB", async () => {
  await assert.rejects(openIdbStorage(undefined), /IndexedDB not available/);
});

test("normalizeSettings: defaults, unknown keys, invalid values", () => {
  assert.deepEqual(normalizeSettings(undefined), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings("x"), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ theme: "dark", uiLocale: "pt-BR", evil: 1 }), {
    theme: "dark",
    uiLocale: "pt-BR",
    installed: false,
    course: null,
    design: null,
    autoUpdatePacks: true,
    dailyGoal: 50,
    weeklyGoal: null,
    intensity: "normal",
    calmMode: false,
    sounds: false,
    speechRate: 1,
    onlineVoices: false,
    donateHintClosed: null,
  });
  assert.equal(normalizeSettings({ installed: true }).installed, true);
  assert.equal(normalizeSettings({ autoUpdatePacks: false }).autoUpdatePacks, false);
  assert.equal(normalizeSettings({ autoUpdatePacks: "no" }).autoUpdatePacks, true);
  assert.equal(normalizeSettings({ installed: "yes" }).installed, false);
  assert.equal(normalizeSettings({}).dailyGoal, 50);
  assert.equal(normalizeSettings({ dailyGoal: 100 }).dailyGoal, 100);
  assert.equal(normalizeSettings({ calmMode: true }).calmMode, true);
  assert.equal(normalizeSettings({ calmMode: "yes" }).calmMode, false);
  assert.equal(normalizeSettings({ sounds: true }).sounds, true);
  assert.equal(normalizeSettings({ sounds: 1 }).sounds, false);
  assert.equal(normalizeSettings({ speechRate: 0.8 }).speechRate, 0.8);
  assert.equal(normalizeSettings({ speechRate: 3 }).speechRate, 1);
  assert.equal(normalizeSettings({ onlineVoices: true }).onlineVoices, true);
  assert.equal(normalizeSettings({ onlineVoices: "yes" }).onlineVoices, false);
  assert.equal(normalizeSettings({ donateHintClosed: "2026-12-17" }).donateHintClosed, "2026-12-17");
  for (const bad of ["17.12.2026", "2026-12-17T00:00", 20261217, true])
    assert.equal(normalizeSettings({ donateHintClosed: bad }).donateHintClosed, null);
  for (const bad of [0, 75, "100", -20, null])
    assert.equal(normalizeSettings({ dailyGoal: bad }).dailyGoal, 50);
  assert.equal(normalizeSettings({}).weeklyGoal, null);
  assert.equal(normalizeSettings({ weeklyGoal: 4 }).weeklyGoal, 4);
  for (const bad of [0, 1, 2, 7, "4", false])
    assert.equal(normalizeSettings({ weeklyGoal: bad }).weeklyGoal, null);
  assert.equal(normalizeSettings({}).intensity, "normal");
  assert.equal(normalizeSettings({ intensity: "light" }).intensity, "light");
  assert.equal(normalizeSettings({ intensity: "ambitious" }).intensity, "ambitious");
  for (const bad of ["heavy", 15, null, ""])
    assert.equal(normalizeSettings({ intensity: bad }).intensity, "normal");
  assert.deepEqual(normalizeSettings({ theme: "neon", uiLocale: "<b>" }), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ uiLocale: 42 }), DEFAULT_SETTINGS);
  // Inherited keys are not settings
  assert.deepEqual(normalizeSettings(Object.create({ theme: "dark" })), DEFAULT_SETTINGS);
});

test("normalizeSettings: course is { id, from } or null", () => {
  assert.deepEqual(normalizeSettings({ course: { id: "es", from: "de" } }).course, { id: "es", from: "de" });
  assert.deepEqual(normalizeSettings({ course: { id: "pt-br", from: "pt-BR" } }).course, {
    id: "pt-br",
    from: "pt-BR",
  });
  for (const bad of [
    "es",
    { id: "es" },
    { id: "ES", from: "de" },
    { id: "es", from: "<b>" },
    { id: "es", from: "de", x: 1 },
  ]) {
    assert.equal(normalizeSettings({ course: bad }).course, null, JSON.stringify(bad));
  }
});

test("normalizeSettings: design is a pack id or null", () => {
  assert.equal(normalizeSettings({ design: "es" }).design, "es");
  assert.equal(normalizeSettings({}).design, null);
  for (const bad of ["Es", "../x", "", 3, { id: "es" }]) {
    assert.equal(normalizeSettings({ design: bad }).design, null, JSON.stringify(bad));
  }
});

test("saveSettings stores only known keys; loadSettings reads them back", async () => {
  const s = createMemoryStorage();
  assert.deepEqual(await loadSettings(s), DEFAULT_SETTINGS);
  const saved = await saveSettings(s, { theme: "light", uiLocale: "de", design: "default", mascot: "x" });
  const expected = {
    theme: "light",
    uiLocale: "de",
    installed: false,
    course: null,
    design: "default",
    autoUpdatePacks: true,
    dailyGoal: 50,
    weeklyGoal: null,
    intensity: "normal",
    calmMode: false,
    sounds: false,
    speechRate: 1,
    onlineVoices: false,
    donateHintClosed: null,
  };
  assert.deepEqual(saved, expected);
  assert.deepEqual(await s.get("settings", "me"), expected);
  assert.deepEqual(await loadSettings(s), expected);
});
