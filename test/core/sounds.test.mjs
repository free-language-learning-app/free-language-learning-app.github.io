import assert from "node:assert/strict";
import { test } from "node:test";
import { SOUND_KINDS, soundNotes } from "../../src/core/sounds.js";

const on = { sounds: true, calmMode: false };

test("soundNotes: silent unless opted in, silent in calm mode", () => {
  assert.deepEqual(soundNotes({ sounds: false, calmMode: false }, "right"), []);
  assert.deepEqual(soundNotes({ sounds: true, calmMode: true }, "right"), []);
  assert.deepEqual(soundNotes(undefined, "right"), []);
  assert.deepEqual(soundNotes(on, "toString"), []);
  assert.deepEqual(soundNotes(on, "nope"), []);
});

test("soundNotes: every kind has short, audible notes", () => {
  assert.deepEqual(SOUND_KINDS, ["right", "almost", "wrong", "done"]);
  for (const kind of SOUND_KINDS) {
    const notes = soundNotes(on, kind);
    assert.ok(notes.length > 0, kind);
    for (const { freq, start, length } of notes) {
      assert.ok(freq >= 200 && freq <= 2000, `${kind} freq`);
      assert.ok(start >= 0 && length > 0 && start + length <= 1, `${kind} timing`);
    }
  }
});

test("soundNotes: returns copies", () => {
  soundNotes(on, "right")[0].freq = 1;
  assert.notEqual(soundNotes(on, "right")[0].freq, 1);
});
