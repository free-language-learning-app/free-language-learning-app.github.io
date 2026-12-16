// Tests for src/core/pack-store.js (ARCHITECTURE §5.7 pack manager, §6 pack updates).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  inventory,
  offlineFiles,
  packBytes,
  packFiles,
  packKey,
  packsInUse,
  stalePaths,
  updateCount,
  updatedEntries,
  updateFiles,
  updateNotes,
} from "../../src/core/pack-store.js";

const mascot = { url: "designs/es/mascot-cccccccc.svg", sha256: "c", bytes: 10 };
const font = { url: "designs/es/nunito-dddddddd.woff2", sha256: "d", bytes: 100 };
const registry = {
  app: { version: "0.30.0" },
  packs: [
    { kind: "ui", id: "en", minApp: "0.1.0", url: "ui/en-aaaaaaaa.json", sha256: "a", bytes: 5 },
    {
      kind: "language",
      id: "es",
      minApp: "0.1.0",
      url: "languages/es-bbbbbbbb.json",
      sha256: "b",
      bytes: 1000,
    },
    // Needs an app newer than the one running in these tests (0.20.0)
    {
      kind: "language",
      id: "de",
      minApp: "0.25.0",
      url: "languages/de-eeeeeeee.json",
      sha256: "e",
      bytes: 2000,
    },
    {
      kind: "design",
      id: "es",
      minApp: "0.1.0",
      url: "designs/es-ffffffff.json",
      sha256: "f",
      bytes: 1,
      assets: [mascot, font],
    },
    { kind: "ui", id: "pt-br", minApp: "0.1.0", url: "ui/pt-br-99999999.json", sha256: "9", bytes: 7 },
  ],
};
const app = "0.20.0";

test("packKey groups every version and asset of a pack, kind folder included", () => {
  assert.equal(packKey("ui/en-aaaaaaaa.json"), "ui/en");
  assert.equal(packKey("ui/pt-br-99999999.json"), "ui/pt-br");
  assert.equal(packKey("designs/es/mascot-cccccccc.svg"), "designs/es");
  assert.equal(packKey("designs/es-ffffffff.json"), "designs/es");
  assert.equal(packKey("index.json"), null);
  assert.equal(packKey("ui/en.json"), null);
});

test("packBytes adds the assets", () => {
  assert.equal(packBytes(registry.packs[3]), 111);
  assert.equal(packBytes(registry.packs[0]), 5);
});

test("packFiles of a split language pack bring every learner language (D53)", () => {
  const entry = {
    url: "languages/de-aaaaaaaa.json",
    sha256: "a",
    bytes: 50,
    assets: [],
    translationFiles: [{ lang: "en", url: "languages/de/tr-en-bbbbbbbb.json", sha256: "b", bytes: 20 }],
  };
  assert.deepEqual(
    packFiles(entry).map((f) => f.url),
    ["languages/de-aaaaaaaa.json", "languages/de/tr-en-bbbbbbbb.json"],
  );
  assert.equal(packBytes(entry), 70);
  assert.equal(packKey("languages/de/tr-en-bbbbbbbb.json"), "languages/de");
});

test("inventory: current, update, needsApp and gone", () => {
  const cached = [
    "index.json",
    "ui/en-aaaaaaaa.json",
    "languages/es-00000001.json",
    "languages/de-00000002.json",
    "languages/it-00000003.json",
  ];
  const rows = inventory(registry, cached, app);
  assert.deepEqual(
    rows.map((r) => [r.key, r.state]),
    [
      ["languages/de", "needsApp"],
      ["languages/es", "update"],
      ["languages/it", "gone"],
      ["ui/en", "current"],
    ],
  );
  assert.equal(rows.find((r) => r.key === "languages/it").entry, null);
});

test("inventory: assets alone do not make a pack installed", () => {
  assert.deepEqual(inventory(registry, [mascot.url], app), []);
});

test("stalePaths: old versions go once the new one is stored, never before", () => {
  const before = ["languages/es-00000001.json", "designs/es/mascot-00000000.svg"];
  assert.deepEqual(stalePaths(registry, before, app), []);
  const after = [...before, "languages/es-bbbbbbbb.json", "designs/es-ffffffff.json", mascot.url];
  assert.deepEqual(stalePaths(registry, after, app), [
    "designs/es/mascot-00000000.svg",
    "languages/es-00000001.json",
  ]);
});

test("stalePaths: a pack that needs a newer app keeps its old version; dropped packs go", () => {
  const cached = ["languages/de-00000002.json", "languages/it-00000003.json", "index.json"];
  assert.deepEqual(stalePaths(registry, cached, app), ["languages/it-00000003.json"]);
  // Once the app is new enough and the update is stored, the old version goes too
  assert.deepEqual(stalePaths(registry, [...cached, "languages/de-eeeeeeee.json"], "0.25.0"), [
    "languages/de-00000002.json",
    "languages/it-00000003.json",
  ]);
});

test("updateFiles: only packs with an update this app can use, assets included, nothing twice", () => {
  const cached = [
    "languages/es-00000001.json",
    "languages/de-00000002.json",
    "designs/es-00000004.json",
    mascot.url,
  ];
  const rows = inventory(registry, cached, app);
  assert.deepEqual(
    updateFiles(rows, cached).map((f) => f.url),
    ["designs/es-ffffffff.json", font.url, "languages/es-bbbbbbbb.json"],
  );
});

test("offlineFiles: every compatible pack not stored yet, with sha256 for the check", () => {
  const files = offlineFiles(registry, ["ui/en-aaaaaaaa.json", font.url], app);
  assert.deepEqual(
    files.map((f) => f.url),
    ["languages/es-bbbbbbbb.json", "designs/es-ffffffff.json", mascot.url, "ui/pt-br-99999999.json"],
  );
  assert.equal(files[0].sha256, "b");
  assert.deepEqual(offlineFiles(null, [], app), []);
});

test("updateCount: only updates this app can use", () => {
  const rows = inventory(
    registry,
    ["ui/en-00000000.json", "languages/de-00000000.json", "ui/pt-br-99999999.json"],
    app,
  );
  assert.equal(updateCount(rows), 1);
  assert.equal(updateCount([]), 0);
  assert.equal(updateCount(rows, new Set(["ui/en"])), 0);
});

test("updatedEntries: waiting updates and new versions stored next to an old one", () => {
  const paths = [
    "ui/en-00000000.json", // update waits
    "languages/es-bbbbbbbb.json", // the course pack: new version loaded by the view at start …
    "languages/es-00000000.json", // … the old one not removed yet
    "ui/pt-br-99999999.json", // current, nothing old
    "languages/de-00000000.json", // needs a newer app: no update
    "designs/es-ffffffff.json", // current; an old asset alone is no update
    "designs/es/mascot-00000000.svg",
  ];
  const ids = updatedEntries(inventory(registry, paths, app)).map((e) => e.id);
  assert.deepEqual(ids, ["es", "en"]);
});

test("updateNotes: only entries with a changes text, in the UI language with en as fallback", () => {
  const entries = [
    {
      id: "es",
      version: "1.1.0",
      name: { en: "Spanish", de: "Spanisch" },
      changes: { en: "20 new cards", de: "20 neue Karten" },
    },
    { id: "fr", version: "1.0.1", name: { en: "French" }, changes: { en: "Typo fixes" } },
    { id: "en", version: "2.0.0", name: { en: "English" } },
  ];
  assert.deepEqual(updateNotes(entries, "de"), [
    { name: "Spanisch", version: "1.1.0", changes: "20 neue Karten" },
    { name: "French", version: "1.0.1", changes: "Typo fixes" },
  ]);
  assert.deepEqual(updateNotes([], "de"), []);
});

test("packsInUse: both UI languages, the course and its design", () => {
  const reg = {
    packs: [
      { kind: "ui", id: "en", url: "ui/en-aaaaaaaa.json" },
      { kind: "ui", id: "de", url: "ui/de-aaaaaaaa.json" },
      { kind: "design", id: "default", url: "designs/default-aaaaaaaa.json" },
      { kind: "design", id: "es", url: "designs/es-aaaaaaaa.json" },
      { kind: "language", id: "es", design: "es", url: "languages/es-aaaaaaaa.json" },
      { kind: "language", id: "de", url: "languages/de-aaaaaaaa.json" },
    ],
  };
  assert.deepEqual([...packsInUse(reg, "de", { course: { id: "es", from: "de" } })].sort(), [
    "designs/es",
    "languages/es",
    "ui/de",
    "ui/en",
  ]);
  assert.deepEqual([...packsInUse(reg, "en", {})].sort(), ["designs/default", "ui/en"]);
});
