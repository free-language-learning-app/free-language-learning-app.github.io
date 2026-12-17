#!/usr/bin/env node
// pack-report – pack check for PRs (ARCHITECTURE §16, ROADMAP Phase 3): runs validate-packs (schema, ids and
// `retired`, version bump, license/authors/sources, no remote URLs; with --base against that ref), then writes
// a Markdown report: changed packs with version, gzip size and translation coverage from the built registry,
// errors and warnings, and an overlap hint when a new language pack teaches a language that already has a
// pack (advisory, never failing). Size budgets themselves are enforced by npm run build (check-size).
// The report goes to $GITHUB_STEP_SUMMARY when set (CI job summary; no PR comment, that would need a write
// token on fork PRs), else to stdout. Exit code = the one of validate-packs.
//
// Usage:   node scripts/build/pack-report.mjs [--base <git ref>] [--site <folder>] [--summary <file>]
//          --base     compare against this ref (CI: origin/<base branch>); without it every pack counts as added
//          --site     built site with packs/index.json (default _site; run npm run build first, else no sizes)
//          --summary  write the Markdown here instead of $GITHUB_STEP_SUMMARY / stdout
// Example: npm run build && node scripts/build/pack-report.mjs --base main
// Used by: .github/workflows/ci.yml (PRs); skills new-pack, review
import { spawnSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { gzipBytes, KIND_DIR } from "../lib/compile.mjs";
import { snapshot } from "../lib/pack-diff.mjs";
import { readRef, readTree } from "../lib/pack-files.mjs";
import { overlaps, packChanges, reportMarkdown } from "../lib/pack-report.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({
    options: {
      base: { type: "string" },
      site: { type: "string", default: "_site" },
      summary: { type: "string" },
    },
  }));
} catch (error) {
  fail(`${error.message} – see --help`);
}
const root = join(repoRoot, "packs");

const run = spawnSync(
  process.execPath,
  [join(repoRoot, "scripts/build/validate-packs.mjs"), ...(values.base ? ["--base", values.base] : [])],
  { encoding: "utf8", cwd: repoRoot },
);
process.stdout.write(run.stdout);
process.stderr.write(run.stderr);
const lines = `${run.stdout}\n${run.stderr}`.split("\n");
const validation = {
  ok: run.status === 0,
  // The closing "✗ n error(s) in …" line is a count, not an error
  errors: lines.filter((l) => l.startsWith("✗ ") && !/^✗ \d+ error\(s\) in /.test(l)),
  warnings: lines.filter((l) => l.startsWith("⚠ ")),
};

let baseFiles = new Map();
if (values.base)
  try {
    baseFiles = readRef(root, values.base);
  } catch (error) {
    fail(error.message);
  }
const base = snapshot(baseFiles);
const head = snapshot(readTree(root));
const changes = packChanges(base, head);

// Registry rows of the build → Map "<kind> <id>" → { gzip, assets, coverage }; empty without a build
const rows = new Map();
const packsDir = resolve(repoRoot, values.site, "packs");
try {
  const registry = JSON.parse(readFileSync(join(packsDir, "index.json"), "utf8"));
  for (const row of registry.packs ?? []) {
    if (!KIND_DIR[row.kind]) continue;
    rows.set(`${row.kind} ${row.id}`, {
      gzip: gzipBytes(readFileSync(join(packsDir, row.url))),
      assets: (row.assets ?? []).reduce((sum, a) => sum + a.bytes, 0),
      coverage: row.coverage,
    });
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  console.log(`⚠ no ${values.site}/packs/index.json – run npm run build for sizes and coverage`);
}

const markdown = reportMarkdown({
  base: values.base ?? "(no base)",
  changes,
  rows,
  hints: overlaps(changes, base, head),
  validation,
});
const target = values.summary ?? process.env.GITHUB_STEP_SUMMARY;
if (values.summary) writeFileSync(target, `${markdown}\n`);
else if (target) appendFileSync(target, `${markdown}\n`);
else console.log(`\n${markdown}`);
process.exit(run.status ?? 1);
