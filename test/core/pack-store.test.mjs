// Tests for src/core/pack-store.js (ARCHITECTURE §5.7 pack manager, §6 pack updates).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  inventory,
  offlineFiles,
  packBytes,
  packKey,
  stalePaths,
  updateFiles,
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
