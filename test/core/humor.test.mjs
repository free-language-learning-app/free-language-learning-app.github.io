// Tests for src/core/humor.js (D84).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  feedbackKind,
  freshMood,
  greetingKind,
  moodFor,
  STREAK_EVERY,
  situationalLine,
} from "../../src/core/humor.js";

const run = (verdicts) => {
  let mood = freshMood();
  return verdicts.map((v) => {
    const r = feedbackKind(mood, v);
    mood = r.mood;
    return r.kind;
  });
};

test("feedbackKind: cheers, a streak line every STREAK_EVERY in a row, comfort on a miss", () => {
  const kinds = run(Array(STREAK_EVERY * 2).fill("right"));
  assert.equal(kinds.filter((k) => k === "streak").length, 2);
  assert.equal(kinds[STREAK_EVERY - 1], "streak");
  assert.equal(kinds[0], "cheers");
  assert.equal(feedbackKind(freshMood(), "wrong").kind, "comfort");
});

test("feedbackKind: right after a miss is a comeback, after almost it is not", () => {
  assert.deepEqual(run(["wrong", "right", "right"]), ["comfort", "comeback", "cheers"]);
  assert.deepEqual(run(["almost", "right"]), [null, "cheers"]);
  assert.deepEqual(run(["right", "right", "almost", "right"]), ["cheers", "cheers", null, "cheers"]);
  assert.equal(feedbackKind(undefined, "right").kind, "cheers");
});

test("situationalLine: own list, {count}, fallback to cheers, else undefined", () => {
  const phrases = { cheers: ["Yes!"], streak: ["{count} in a row!"], comfort: [] };
  assert.equal(
    situationalLine(phrases, "streak", () => 0, 5),
    "5 in a row!",
  );
  assert.equal(
    situationalLine(phrases, "comeback", () => 0.99),
    "Yes!",
  );
  assert.equal(
    situationalLine(phrases, "comfort", () => 0),
    undefined,
  );
  assert.equal(
    situationalLine(undefined, "cheers", () => 0),
    undefined,
  );
  assert.equal(
    situationalLine({ cheers: ["a", "b"] }, "cheers", () => 0.999),
    "b",
  );
});

test("greetingKind: nothing on a first visit, back after a long break, else the hour", () => {
  assert.equal(greetingKind(23, [], "2026-12-20"), null);
  assert.equal(greetingKind(12, ["2026-12-01"], "2026-12-20"), "back");
  assert.equal(greetingKind(23, ["2026-12-01"], "2026-12-20"), "back");
  // Practised today already: no welcome back, the hour decides
  assert.equal(greetingKind(12, ["2026-12-01", "2026-12-20"], "2026-12-20"), null);
  assert.equal(greetingKind(23, ["2026-12-19"], "2026-12-20"), "night");
  assert.equal(greetingKind(6, ["2026-12-19"], "2026-12-20"), "early");
  assert.equal(greetingKind(12, ["2026-12-19"], "2026-12-20"), null);
  assert.equal(greetingKind(23, ["2026-12-20"], "2026-12-20"), "night");
});

test("moodFor maps line kinds to mascot moods", () => {
  assert.equal(moodFor("cheers"), "happy");
  assert.equal(moodFor("comfort"), "sad");
  assert.equal(moodFor("streak"), "party");
  assert.equal(moodFor("comeback"), "smug");
  assert.equal(moodFor(null), null);
  assert.equal(moodFor("toString"), null);
});

test("a run of five right answers after a miss ends in a party, starting smug", () => {
  assert.deepEqual(run(["wrong", "right", "right", "right", "right", "right"]).map(moodFor), [
    "sad",
    "smug",
    "happy",
    "happy",
    "happy",
    "party",
  ]);
});
