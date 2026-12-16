// releaseNotes: the CHANGELOG section of one version, used as GitHub release notes (ARCHITECTURE §17).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { releaseNotes } from "../../scripts/lib/changelog.mjs";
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
