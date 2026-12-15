#!/usr/bin/env node
// bump-version – raise the app version for the next commit (D25): every commit gets a SemVer step.
// feat → minor · fix/docs/chore/… → patch · breaking (`!`, BREAKING CHANGE) → major (minor while 0.x)
// · chore(release) → no bump. Writes package.json and package-lock.json; stage them with the commit.
//
// Usage:   node scripts/agent/bump-version.mjs "<commit message>" [--dry-run]
//          node scripts/agent/bump-version.mjs --kind <major|minor|patch> [--dry-run]
// Example: node scripts/agent/bump-version.mjs "feat(core): add SRS scheduler"
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { bump, bumpKind } from "../lib/semver.mjs";

helpFrom(import.meta.url);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { kind: { type: "string" }, "dry-run": { type: "boolean", default: false } },
});
if (!values.kind && !positionals[0]) fail('message missing – example: bump-version.mjs "fix(core): …"');

const read = (file) => JSON.parse(readFileSync(join(repoRoot, file), "utf8"));
// Same format npm writes (2 spaces, final newline), so the diff is only the version lines
const write = (file, data) => writeFileSync(join(repoRoot, file), `${JSON.stringify(data, null, 2)}\n`);

const pkg = read("package.json");
const prev = pkg.version;
let kind;
let next;
try {
  kind = values.kind ?? bumpKind(positionals.join(" "), prev);
  if (kind === null) {
    console.log(`= ${prev} (release commit, no bump)`);
    process.exit(0);
  }
  next = bump(prev, kind);
} catch (error) {
  fail(error.message);
}

if (!values["dry-run"]) {
  const lock = read("package-lock.json");
  pkg.version = next;
  lock.version = next;
  lock.packages[""].version = next;
  write("package.json", pkg);
  write("package-lock.json", lock);
}
console.log(`${prev} → ${next} (${kind})${values["dry-run"] ? ", dry run" : ""}`);
