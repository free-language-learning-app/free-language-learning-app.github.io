// releaseNotes: the CHANGELOG section of one version, used as GitHub release notes (ARCHITECTURE §17).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { changelogLinkProblems, releaseNotes } from "../../scripts/lib/changelog.mjs";
import { repoRoot } from "../../scripts/lib/cli.mjs";

const log = `# Changelog

## [Unreleased]

## [0.2.0] – 2026-12-20

### Added
- Courses.

## [0.1.10] – 2026-12-18

- Fix.

## [0.1.1] – 2026-12-16

## [0.1.0] – 2026-12-15

First build.
`;

test("returns the body of the version's section without its heading", () => {
  assert.equal(releaseNotes(log, "0.2.0"), "### Added\n- Courses.");
  assert.equal(releaseNotes(log, "0.1.0"), "First build.");
});

test("matches the version exactly, not as a prefix", () => {
  assert.equal(releaseNotes(log, "0.1.1"), null);
  assert.equal(releaseNotes(log, "0.1.10"), "- Fix.");
});

test("missing or empty sections give null", () => {
  assert.equal(releaseNotes(log, "9.9.9"), null);
  assert.equal(releaseNotes(log, "Unreleased"), null);
});

test("the repo's first release has notes", () => {
  assert.match(releaseNotes(readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8"), "0.1.0"), /app shell/);
});

const base = "https://github.com/o/r";
const links = (unreleased, own) =>
  `${log}\n[Unreleased]: ${base}/compare/${unreleased}...HEAD\n${own}\n[0.1.0]: ${base}/releases/tag/v0.1.0\n`;

test("link lines of the newest release pass", () => {
  assert.deepEqual(
    changelogLinkProblems(links("v0.2.0", `[0.2.0]: ${base}/compare/v0.1.10...v0.2.0`), "0.2.0"),
    [],
  );
  assert.deepEqual(changelogLinkProblems(links("v0.2.0", ""), "0.1.0"), [
    `CHANGELOG.md link "[Unreleased]:" must compare from v0.1.0...HEAD, is: ${base}/compare/v0.2.0...HEAD`,
  ]);
  assert.deepEqual(changelogLinkProblems(links("v0.2.0", ""), "0.1.0", { latest: false }), []);
});

test("a missing or wrong version link and a stale [Unreleased] are reported", () => {
  const missing = changelogLinkProblems(links("v0.1.10", ""), "0.2.0");
  assert.equal(missing.length, 2);
  assert.match(missing[0], /lacks the link line "\[0\.2\.0\]:/);
  assert.match(missing[1], /compare from v0\.2\.0\.\.\.HEAD/);
  const wrong = changelogLinkProblems(links("v0.2.0", `[0.2.0]: ${base}/compare/v0.1.0...v0.1.10`), "0.2.0");
  assert.equal(wrong.length, 1);
  assert.match(wrong[0], /does not point at v0\.2\.0/);
});

test("the repo's changelog has the link lines of its newest release", () => {
  const changelog = readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8");
  const newest = /^## \[(\d+\.\d+\.\d+)\]/m.exec(changelog)[1];
  assert.deepEqual(changelogLinkProblems(changelog, newest), []);
});
