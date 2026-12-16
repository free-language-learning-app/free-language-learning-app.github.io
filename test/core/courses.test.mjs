// Tests for src/core/courses.js (ARCHITECTURE §5.7).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activeCategories,
  activeDesign,
  courseDesign,
  courseOverview,
  findCourse,
  learnerLanguages,
  listCourses,
} from "../../src/core/courses.js";

const lang = (id, name, coverage, minApp = "0.1.0") => ({ kind: "language", id, name, coverage, minApp });
const registry = {
  packs: [
    lang("es", { en: "Spanish", de: "Spanisch" }, { de: 100 }),
    lang("de", { en: "German", de: "Deutsch" }, { en: 78, es: 33, de: 100 }),
    lang("en", { en: "English", de: "Englisch" }, { de: 100, fr: 0 }, "9.0.0"),
    { kind: "ui", id: "de", name: { de: "Deutsch" }, coverage: { de: 100 }, minApp: "0.1.0" },
  ],
};

test("learnerLanguages: best coverage first, 0 % left out", () => {
  assert.deepEqual(learnerLanguages(registry.packs[1]), ["de", "en", "es"]);
  assert.deepEqual(learnerLanguages(registry.packs[2]), ["de"]);
  assert.deepEqual(learnerLanguages({}), []);
});

test("listCourses: UI language first, by name, never a pack from its own language", () => {
  const de = listCourses(registry, "de", "1.0.0");
  assert.deepEqual(
    de.map((c) => `${c.id}<${c.from}`),
    ["en<de", "es<de", "de<en", "de<es"],
  );
  assert.equal(de[0].name, "Englisch");
  assert.equal(de[0].compatible, false); // minApp 9.0.0
  assert.equal(de[1].compatible, true);
  assert.equal(de[3].coverage, 33);
  const en = listCourses(registry, "en", "1.0.0");
  assert.deepEqual(
    en.map((c) => `${c.id}<${c.from}`),
    ["de<en", "en<de", "de<es", "es<de"],
  );
  assert.deepEqual(listCourses({}, "en", "1.0.0"), []);
});

test("findCourse: matches id and learner language", () => {
  const courses = listCourses(registry, "de", "1.0.0");
  assert.equal(findCourse(courses, { id: "es", from: "de" })?.name, "Spanisch");
  assert.equal(findCourse(courses, { id: "es", from: "en" }), null);
  assert.equal(findCourse(courses, null), null);
});

test("courseOverview: only translated cards, levels in pack order", () => {
  const pack = {
    levels: ["A1", "A2", "B1"],
    categories: [
      {
        id: "food",
        name: { en: "Food", de: "Essen" },
        emoji: "🥘",
        cards: [
          { id: "a", level: "A1", tr: { de: "a", en: "a" } },
          { id: "b", level: "A2", tr: { de: ["b", "bb"] } },
          { id: "c", level: "A1", tr: { en: "c" } },
          { id: "d", level: "A1", tr: { de: [] } },
        ],
      },
      { id: "empty", name: { en: "Empty" }, cards: [{ id: "e", level: "A1", tr: { en: "e" } }] },
    ],
  };
  assert.deepEqual(courseOverview(pack, "de", "de"), {
    levels: { A1: 1, A2: 1, B1: 0 },
    categories: [{ id: "food", name: "Essen", emoji: "🥘", cards: 2, levels: { A1: 1, A2: 1 } }],
  });
  const en = courseOverview(pack, "en", "en");
  assert.deepEqual(en.levels, { A1: 3, A2: 0, B1: 0 });
  assert.deepEqual(
    en.categories.map((c) => [c.id, c.emoji, c.cards]),
    [
      ["food", "🥘", 2],
      ["empty", "", 1],
    ],
  );
  assert.deepEqual(courseOverview(null, "de", "de"), { levels: {}, categories: [] });
});

test("courseDesign: the language pack's design, null without one", () => {
  const reg = { packs: [{ ...registry.packs[0], design: "es" }, registry.packs[1]] };
  assert.equal(courseDesign(reg, { id: "es", from: "de" }), "es");
  assert.equal(courseDesign(reg, { id: "de", from: "en" }), null); // no design named
  assert.equal(courseDesign(reg, { id: "fr", from: "de" }), null); // pack gone
  assert.equal(courseDesign(reg, null), null);
});

test("activeDesign: the learner's choice, else the course's design, else default", () => {
  const design = (id) => ({ kind: "design", id, minApp: "0.1.0" });
  const reg = {
    packs: [{ ...registry.packs[0], design: "es" }, registry.packs[1], design("es"), design("night")],
  };
  const es = { id: "es", from: "de" };
  assert.equal(activeDesign(reg, { design: "night", course: es }), "night");
  assert.equal(activeDesign(reg, { design: null, course: es }), "es");
  assert.equal(activeDesign(reg, { design: "gone", course: es }), "es"); // pack removed: course again
  assert.equal(activeDesign(reg, { design: "gone", course: null }), "default");
  assert.equal(activeDesign(reg, { design: "de", course: null }), "default"); // a language pack, not a design
  assert.equal(activeDesign(reg), "default");
});

test("activeCategories: known picks only; none left or all picked → null (all topics)", () => {
  const all = ["food", "work", "travel"];
  assert.equal(activeCategories(null, all), null);
  assert.deepEqual(activeCategories(["work", "food"], all), ["food", "work"]); // pack order
  assert.deepEqual(activeCategories(["gone", "travel"], all), ["travel"]);
  assert.equal(activeCategories(["gone"], all), null);
  assert.equal(activeCategories(["travel", "work", "food"], all), null);
});
