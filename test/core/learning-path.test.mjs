// Tests for src/core/learning-path.js (ARCHITECTURE §10, D88).
import assert from "node:assert/strict";
import { test } from "node:test";
import { learningPath, pathPreview } from "../../src/core/learning-path.js";

const card = (id, level, extra = {}) => ({ id, level, tr: { de: id }, ...extra });
const pack = {
  levels: ["A1", "A2", "B1"],
  categories: [
    { id: "food", cards: [card("f1", "A1"), card("f2", "A2")] },
    { id: "travel", cards: [card("t1", "A1"), card("t2", "B1", { tr: { en: "x" } })] },
    { id: "grammar", cards: [card("g1", "B1")] },
    { id: "hello", cards: [card("h1", "A1"), card("h2", "A1")] },
  ],
};
const state = (seen, right) => ({ box: 1, seen, right });

test("without path: category order; nothing learned → start with the first topic", () => {
  const path = learningPath(pack, "de", "A1", new Map());
  assert.deepEqual(
    path.steps.map((s) => [s.id, s.total, s.state]),
    [
      ["food", 2, "open"],
      ["travel", 1, "open"],
      ["grammar", 1, "open"],
      ["hello", 2, "open"],
    ],
  );
  assert.equal(path.next, "food");
  assert.equal(path.done, 0);
});

test("the pack's path sets order and steps; unknown ids and empty topics are left out", () => {
  const withPath = { ...pack, path: ["hello", "gone", "travel", "food"] };
  const path = learningPath(withPath, "de", "A2", new Map());
  // A2 and above: hello and travel have no cards left, food keeps f2
  assert.deepEqual(
    path.steps.map((s) => s.id),
    ["food"],
  );
  const a1 = learningPath(withPath, "de", "A1", new Map());
  assert.deepEqual(
    a1.steps.map((s) => s.id),
    ["hello", "travel", "food"],
  );
});

test("a started topic comes before an earlier open one; done topics are skipped", () => {
  const withPath = { ...pack, path: ["hello", "food", "travel"] };
  const progress = new Map([
    ["h1", state(1, 1)],
    ["h2", state(2, 1)],
    ["t1", state(1, 0)],
  ]);
  const path = learningPath(withPath, "de", "A1", progress);
  assert.deepEqual(
    path.steps.map((s) => [s.id, s.seen, s.known, s.state]),
    [
      ["hello", 2, 2, "done"],
      ["food", 0, 0, "open"],
      ["travel", 1, 0, "started"],
    ],
  );
  assert.equal(path.next, "travel");
  assert.equal(path.done, 1);
});

test("all done → no next step and an empty preview", () => {
  const withPath = { ...pack, path: ["hello"] };
  const progress = new Map([
    ["h1", state(1, 1)],
    ["h2", state(1, 1)],
  ]);
  const path = learningPath(withPath, "de", "A1", progress);
  assert.equal(path.next, null);
  assert.deepEqual(pathPreview(path), []);
});

test("preview: the suggested step and the ones after it, capped", () => {
  const path = learningPath(
    pack,
    "de",
    "A1",
    new Map([
      ["f1", state(1, 1)],
      ["f2", state(1, 1)],
    ]),
  );
  assert.deepEqual(
    pathPreview(path, 2).map((s) => s.id),
    ["travel", "grammar"],
  );
});

test("missing pack or progress doesn't throw", () => {
  assert.deepEqual(learningPath(null, "de", "A1", null), { steps: [], next: null, done: 0 });
});
