import assert from "node:assert/strict";
import test from "node:test";
import { BackupError } from "../../src/core/backup.js";
import {
  matchLegacyWords,
  mergeLegacyProgress,
  parseLegacyExport,
  parseLegacyText,
} from "../../src/core/legacy-import.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const now = new Date(2026, 11, 16, 12);
const pack = {
  categories: [
    {
      id: "restaurant",
      cards: [
        { id: "el-agua", term: "el agua" },
        { id: "el-camarero", term: ["el camarero", "la camarera"] },
      ],
    },
    { id: "school", cards: [{ id: "el-agua-school", term: "el agua" }] },
  ],
};
const vamos = (woerter, extra = {}) => ({
  format: "vamos-fortschritt",
  version: 1,
  niveau: "A2",
  woerter,
  ...extra,
});

test("parseLegacyExport: knows both old apps, ignores other files", () => {
  assert.equal(parseLegacyExport({ format: "flla-backup" }), null);
  assert.equal(parseLegacyExport({ format: "toString", version: 1, woerter: [] }), null);
  assert.equal(parseLegacyExport([]), null);
  const es = parseLegacyExport(
    vamos([{ spanisch: "el agua", thema: "Restaurant", box: 9, letztesErgebnis: "fast" }]),
  );
  assert.equal(es.packId, "es");
  assert.equal(es.level, "A2");
  assert.deepEqual(es.words[0], {
    theme: "Restaurant",
    term: "el agua",
    box: 5,
    seen: 0,
    right: 0,
    wrong: 0,
    lastResult: "almost",
    practiced: null,
  });
  const en = parseLegacyExport({
    format: "cheerio-fortschritt",
    version: 1,
    woerter: [{ englisch: "water", thema: "Kochen", box: 1 }],
  });
  assert.equal(en.packId, "en");
  assert.equal(en.level, null);
  assert.equal(en.words.length, 1);
});

test("parseLegacyExport: newer version and broken lists are refused, broken words skipped", () => {
  assert.throws(
    () => parseLegacyExport(vamos([], { version: 2 })),
    (e) => e instanceof BackupError && e.code === "newer",
  );
  assert.throws(
    () => parseLegacyExport(vamos(null)),
    (e) => e.code === "invalid",
  );
  assert.equal(
    parseLegacyExport(vamos([null, { spanisch: 3, thema: "Restaurant" }, { englisch: "x", thema: "Zeit" }]))
      .words.length,
    0,
  );
  assert.equal(parseLegacyText("{nope"), null);
  assert.equal(parseLegacyText(JSON.stringify({ format: "flla-backup" })), null);
  assert.equal(parseLegacyText(JSON.stringify(vamos([]))).packId, "es");
});

test("matchLegacyWords: finds cards by category and any answer form, keeps the higher box", () => {
  const words = parseLegacyExport(
    vamos([
      {
        spanisch: "el agua",
        thema: "Restaurant",
        box: 2,
        gezeigt: 4,
        richtig: 2,
        falsch: 1,
        geuebt: "2026-12-10T09:00:00",
      },
      { spanisch: "la camarera", thema: "Restaurant", box: 1 },
      { spanisch: "el camarero / la camarera", thema: "Restaurant", box: 3 },
      { spanisch: "El Agua", thema: "Schule", box: 0 },
      { spanisch: "el pan", thema: "Restaurant", box: 1 },
      { spanisch: "el agua", thema: "Unbekannt", box: 1 },
    ]),
  );
  const { progress, matched, total } = matchLegacyWords(words, pack, now);
  assert.equal(total, 6);
  assert.equal(matched, 4);
  assert.deepEqual(progress.get("el-agua"), {
    box: 2,
    due: "2026-12-12",
    seen: 4,
    right: 2,
    wrong: 1,
    lastResult: null,
  });
  assert.equal(progress.get("el-camarero").box, 3);
  assert.equal(progress.get("el-agua-school").due, "2026-12-16");
});

test("mergeLegacyProgress: keeps cards that are further here, sets the level only once", async () => {
  const storage = createMemoryStorage();
  await storage.put("progress", "es/el-agua", {
    box: 4,
    due: "2026-12-20",
    seen: 9,
    right: 5,
    wrong: 0,
    lastResult: "right",
  });
  const progress = new Map([
    ["el-agua", { box: 2, due: "2026-12-12", seen: 1, right: 1, wrong: 0, lastResult: null }],
    ["el-camarero", { box: 3, due: "2026-12-16", seen: 1, right: 1, wrong: 0, lastResult: null }],
  ]);
  assert.equal(await mergeLegacyProgress(storage, { packId: "es", level: "A2", progress }, now), 1);
  assert.equal((await storage.get("progress", "es/el-agua")).box, 4);
  assert.equal((await storage.get("progress", "es/el-camarero")).box, 3);
  assert.equal((await storage.get("courses", "es")).level, "A2");
  await mergeLegacyProgress(storage, { packId: "es", level: "B1", progress: new Map() }, now);
  assert.equal((await storage.get("courses", "es")).level, "A2");
});
