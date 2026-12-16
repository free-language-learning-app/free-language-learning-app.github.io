// Tests for src/core/leitner.js and src/core/learner-store.js (ARCHITECTURE §7, §8).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  loadCourseCategories,
  loadCourseLevel,
  loadProgress,
  saveCourseCategories,
  saveCourseLevel,
  saveProgress,
} from "../../src/core/learner-store.js";
import {
  addDays,
  availableLevels,
  levelCards,
  localDay,
  normalizeProgress,
  rateFlashcard,
  rateTest,
  selectSession,
  testDirection,
} from "../../src/core/leitner.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const now = new Date(2026, 11, 31, 20, 0); // local 2026-12-31, evening

test("localDay and addDays: local calendar days across a year end", () => {
  assert.equal(localDay(now), "2026-12-31");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2026-12-31", 0), "2026-12-31");
});

test("normalizeProgress: invalid values fall back, unknown keys dropped", () => {
  assert.equal(normalizeProgress(undefined), null);
  assert.deepEqual(
    normalizeProgress({
      box: 9,
      due: "soon",
      seen: -1,
      right: 2,
      extra: 1,
      lastResult: "x",
    }),
    {
      box: 0,
      due: null,
      seen: 0,
      right: 2,
      wrong: 0,
      lastResult: null,
    },
  );
});

test("rateFlashcard: up to box 2 at most, never down on 'knew', one down on 'again'", () => {
  const first = rateFlashcard(undefined, true, now);
  assert.deepEqual(first, {
    box: 1,
    due: "2027-01-01",
    seen: 1,
    right: 1,
    wrong: 0,
    lastResult: "right",
  });
  const second = rateFlashcard(first, true, now);
  assert.equal(second.box, 2);
  assert.equal(second.due, "2027-01-02");
  assert.equal(rateFlashcard(second, true, now).box, 2); // self-rating stops at 2
  assert.equal(rateFlashcard({ box: 4, due: "2026-12-31" }, true, now).box, 4); // earned in the test, kept
  const again = rateFlashcard(second, false, now);
  assert.deepEqual([again.box, again.due, again.wrong, again.lastResult], [1, "2027-01-01", 1, "wrong"]);
  assert.equal(rateFlashcard(undefined, false, now).box, 0);
  assert.equal(rateFlashcard(undefined, false, now).due, "2026-12-31"); // box 0: due again today
});

const card = (id, level, tr = { de: id }) => ({ id, level, term: id, tr });
const pack = {
  levels: ["A1", "A2", "B1"],
  categories: [
    {
      id: "food",
      cards: [card("b1", "B1"), card("a1", "A1"), card("x", "A1", { en: "x" })],
    },
    {
      id: "work",
      cards: [card("a2", "A2"), card("a1b", "A1"), { ...card("old", "A1"), retired: true }],
    },
  ],
};

test("levelCards: chosen level first, then higher; lower, untranslated and retired cards left out", () => {
  assert.deepEqual(
    levelCards(pack, "de", "A1").map((c) => c.id),
    ["a1", "a1b", "a2", "b1"],
  );
  assert.deepEqual(
    levelCards(pack, "de", "A2").map((c) => c.id),
    ["a2", "b1"],
  );
  assert.equal(levelCards(pack, "de", "A1")[0].category, "food");
  assert.deepEqual(
    levelCards(pack, "de", "A1", ["work"]).map((c) => c.id),
    ["a1b", "a2"],
  );
  assert.equal(levelCards(pack, "de", "A1", null).length, 4);
  assert.deepEqual(availableLevels(pack, "de"), ["A1", "A2", "B1"]);
  assert.deepEqual(availableLevels(pack, "en"), ["A1"]);
});

test("selectSession: due (wrong, low box, oldest) before new, soon fills up, never box 5", () => {
  const cards = ["n1", "n2", "d1", "d2", "d3", "s1", "s5"].map((id) => card(id, "A1"));
  const progress = new Map([
    ["d1", { box: 2, due: "2026-12-30", lastResult: "right" }],
    ["d2", { box: 3, due: "2026-12-01", lastResult: "wrong" }],
    ["d3", { box: 1, due: "2026-12-31", lastResult: "right" }],
    ["s1", { box: 1, due: "2027-01-01", lastResult: "right" }],
    ["s5", { box: 5, due: "2027-01-01", lastResult: "right" }],
  ]);
  const session = selectSession(cards, progress, now, 10);
  assert.deepEqual(
    session.cards.map((c) => c.id),
    ["d2", "d3", "d1", "n1", "n2", "s1"],
  );
  assert.equal(session.due, 3);
  assert.equal(session.fresh, 2);
  assert.deepEqual(
    selectSession(cards, progress, now, 2).cards.map((c) => c.id),
    ["d2", "d3"],
  );
});

test("learner-store: level and progress round-trip, other packs ignored", async () => {
  const storage = createMemoryStorage();
  assert.equal(await loadCourseLevel(storage, "es"), null);
  await saveCourseLevel(storage, "es", "A2", now);
  assert.equal(await loadCourseLevel(storage, "es"), "A2");
  const created = (await storage.get("courses", "es")).createdAt;
  await saveCourseLevel(storage, "es", "B1", new Date(2027, 0, 5));
  assert.equal((await storage.get("courses", "es")).createdAt, created);
  await assert.rejects(saveCourseLevel(storage, "es", "Z9", now), RangeError);

  assert.equal(await loadCourseCategories(storage, "es"), null);
  await saveCourseCategories(storage, "es", ["food", "work"], now);
  assert.deepEqual(await loadCourseCategories(storage, "es"), ["food", "work"]);
  assert.equal(await loadCourseLevel(storage, "es"), "B1"); // level kept
  await saveCourseCategories(storage, "es", null, now);
  assert.equal(await loadCourseCategories(storage, "es"), null);
  assert.equal("categories" in (await storage.get("courses", "es")), false);
  await assert.rejects(saveCourseCategories(storage, "es", [], now), RangeError);
  await assert.rejects(saveCourseCategories(storage, "es", ["<b>"], now), RangeError);
  await storage.put("courses", "fr", { categories: ["ok", 3, "Bad Id"] }); // e.g. from a backup
  assert.deepEqual(await loadCourseCategories(storage, "fr"), ["ok"]);
  await saveCourseCategories(storage, "fr", ["x"], now);
  assert.equal((await storage.get("courses", "fr")).createdAt, now.toISOString());

  await saveProgress(storage, "es", "hola", rateFlashcard(undefined, true, now));
  await saveProgress(storage, "esx", "hola", rateFlashcard(undefined, false, now));
  const progress = await loadProgress(storage, "es");
  assert.deepEqual([...progress.keys()], ["hola"]);
  assert.equal(progress.get("hola").box, 1);
});

test("rateTest: right up to box 5, wrong down to box 0, almost keeps the box", () => {
  let state = rateTest(undefined, "right", now);
  assert.deepEqual(state, { box: 1, due: "2027-01-01", seen: 1, right: 1, wrong: 0, lastResult: "right" });
  for (let i = 0; i < 6; i++) state = rateTest(state, "right", now);
  assert.equal(state.box, 5);
  assert.equal(state.due, "2027-01-30");
  state = rateTest(state, "almost", now);
  assert.equal(state.box, 5);
  assert.equal(state.lastResult, "almost");
  assert.equal(state.right + state.wrong, 7);
  state = rateTest(state, "wrong", now);
  assert.equal(state.box, 4);
  assert.equal(state.due, "2027-01-07");
  assert.equal(rateTest({ box: 0 }, "wrong", now).box, 0);
  assert.equal(rateTest({ box: 0 }, "wrong", now).due, "2026-12-31");
  assert.equal(normalizeProgress(state).lastResult, "wrong");
});

test("testDirection: boxes 0-1 recognition, 2+ production", () => {
  assert.equal(testDirection(undefined), "recognition");
  assert.equal(testDirection({ box: 1 }), "recognition");
  assert.equal(testDirection({ box: 2 }), "production");
  assert.equal(testDirection({ box: 5 }), "production");
});
