import assert from "node:assert/strict";
import { test } from "node:test";
import { grammarTables, VERB_FORMS_ROUND, verbFormCount, verbFormRound } from "../../src/core/grammar.js";

const table = {
  id: "present",
  kind: "conjugation",
  name: { en: "Present" },
  persons: ["yo", "tú", "él"],
  verbs: [
    { verb: "hablar", tr: { de: "sprechen" }, forms: ["hablo", "hablas", "habla"] },
    { verb: "llover", forms: [null, null, "llueve"] },
  ],
};

test("grammarTables keeps conjugation tables up to the course level", () => {
  const pack = {
    grammar: [table, { ...table, id: "past", level: "A2" }, { ...table, id: "subj", level: "B1" }],
  };
  assert.deepEqual(
    grammarTables(pack, "A2").map((t) => t.id),
    ["present", "past"],
  );
  assert.deepEqual(
    grammarTables(pack, "A1").map((t) => t.id),
    ["present"],
  );
  // Unknown or missing level: no filter
  assert.equal(grammarTables(pack, undefined).length, 3);
  assert.deepEqual(grammarTables({}, "A1"), []);
  assert.deepEqual(grammarTables({ grammar: [{ ...table, kind: "plural" }] }, "A1"), []);
});

test("verbFormCount counts the forms that exist", () => {
  assert.equal(verbFormCount(table), 4);
  assert.equal(verbFormCount(undefined), 0);
});

test("verbFormRound asks each existing form once, in random order", () => {
  const round = verbFormRound(table, () => 0);
  assert.equal(round.length, 4);
  assert.deepEqual(new Set(round.map((q) => `${q.verb}:${q.person}`)).size, 4);
  assert.ok(!round.some((q) => q.forms == null));
  const llueve = round.find((q) => q.verb === "llover");
  assert.deepEqual(llueve, { verb: "llover", tr: undefined, person: "él", forms: "llueve" });
  assert.deepEqual(round.find((q) => q.forms === "hablas").tr, { de: "sprechen" });
  // random() = 0 moves the first item to the end, so the order differs from the table's
  assert.notDeepEqual(
    round.map((q) => q.forms),
    ["hablo", "hablas", "habla", "llueve"],
  );
});

test("verbFormRound stops at count and stays in range for random() close to 1", () => {
  assert.equal(verbFormRound(table, () => 0.999999, 2).length, 2);
  assert.equal(verbFormRound(table, Math.random).length, Math.min(VERB_FORMS_ROUND, 4));
  assert.deepEqual(verbFormRound(undefined, Math.random), []);
});
