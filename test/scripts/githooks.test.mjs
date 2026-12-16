import assert from "node:assert/strict";
import { test } from "node:test";
import { bumpDecision } from "../../scripts/lib/githooks.mjs";

const base = {
  message: "feat(packs): x",
  parents: 1,
  busy: false,
  versionChanged: false,
  dirty: false,
  current: "0.3.0",
};

test("bumpDecision: feat → minor, fix → patch, breaking while 0.x → minor", () => {
  assert.deepEqual(bumpDecision(base), { kind: "minor", next: "0.4.0" });
  assert.deepEqual(bumpDecision({ ...base, message: "fix(core): y" }), { kind: "patch", next: "0.3.1" });
  assert.deepEqual(bumpDecision({ ...base, message: "feat!: z" }), { kind: "minor", next: "0.4.0" });
});

test("bumpDecision: leaves replays, merges, releases and manual bumps alone", () => {
  assert.match(bumpDecision({ ...base, busy: true }).skip, /rebase/);
  assert.equal(bumpDecision({ ...base, parents: 2 }).skip, "merge commit");
  assert.equal(bumpDecision({ ...base, parents: 0 }).skip, "first commit");
  assert.equal(bumpDecision({ ...base, message: "chore(release): 0.4.0" }).skip, "release commit");
  assert.match(bumpDecision({ ...base, versionChanged: true }).skip, /already/);
});

test("bumpDecision: no bump for non-conventional messages or dirty package files", () => {
  assert.match(bumpDecision({ ...base, message: "Update stuff" }).skip, /conventional/);
  assert.match(bumpDecision({ ...base, dirty: true }).skip, /by hand/);
});
