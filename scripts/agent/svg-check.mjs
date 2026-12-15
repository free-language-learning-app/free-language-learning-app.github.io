#!/usr/bin/env node
// svg-check – checks SVG files against the allowlist of ARCHITECTURE §12 (no scripts, styles,
// external references, unknown elements) and a size limit. Exit code 1 if anything is wrong.
//
// Usage:   node scripts/agent/svg-check.mjs <file.svg>… [--max 8192]
// Example: node scripts/agent/svg-check.mjs src/icons/logo.svg --max 2048
// Used by: skills new-pack (design packs), frontend (icons); later by the pack validator (scripts/lib/svg.mjs)
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { fail, helpFrom } from "../lib/cli.mjs";
import { checkSvg } from "../lib/svg.mjs";

helpFrom(import.meta.url);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { max: { type: "string", default: "8192" } },
});
if (positionals.length === 0)
  fail("no file given – example: node scripts/agent/svg-check.mjs src/icons/logo.svg");

let bad = 0;
for (const file of positionals) {
  const { bytes, problems } = checkSvg(readFileSync(file, "utf8"), { maxBytes: Number(values.max) });
  console.log(`${problems.length ? "✗" : "✓"} ${file} – ${bytes} bytes`);
  for (const problem of problems) console.log(`    ${problem}`);
  if (problems.length) bad++;
}
process.exitCode = bad ? 1 : 0;
