#!/usr/bin/env node
// release-notes – prints the CHANGELOG.md section of a release tag, for `gh release create --notes-file`.
// Fails when the tag is not "v" + the package.json version, or when CHANGELOG.md has no section for it:
// a tag must never become a release with the wrong version or blank notes (ARCHITECTURE §17).
//
// Usage:   node scripts/build/release-notes.mjs --tag <vX.Y.Z>
// Example: node scripts/build/release-notes.mjs --tag v0.2.0 > notes.md
// Used by: .github/workflows/pages.yml (job release), skill release
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { releaseNotes } from "../lib/changelog.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { tag: { type: "string" } } });
if (!values.tag) fail("usage: node scripts/build/release-notes.mjs --tag <vX.Y.Z>");

const { version } = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));
if (values.tag !== `v${version}`) fail(`tag ${values.tag} does not match package.json version ${version}`);
const notes = releaseNotes(readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8"), version);
if (!notes) fail(`CHANGELOG.md has no section "## [${version}]" with content`);
console.log(notes);
