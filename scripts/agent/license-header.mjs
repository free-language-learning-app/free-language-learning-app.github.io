// license-header.mjs – check or add the SPDX/copyright header in src/**/*.js|css (D55)
// Usage:   node scripts/agent/license-header.mjs [--fix]
// Example: node scripts/agent/license-header.mjs --fix   (after adding a new file under src/)
// Used by: frontend skill; test/scripts/license-header.test.mjs checks the same rule in npm test
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { hasHeader, needsHeader, withHeader } from "../lib/license-header.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { fix: { type: "boolean" } } });

const files = readdirSync(join(repoRoot, "src"), { recursive: true })
  .map((p) => join(repoRoot, "src", p))
  .filter(needsHeader);
const missing = files.filter((f) => !hasHeader(readFileSync(f, "utf8"), f));

if (values.fix) {
  for (const f of missing) writeFileSync(f, withHeader(readFileSync(f, "utf8"), f));
  console.log(`✓ header added to ${missing.length} of ${files.length} files`);
} else if (missing.length) {
  const list = missing.slice(0, 10).map((f) => relative(repoRoot, f));
  const more = missing.length > 10 ? ` … ${missing.length - 10} more` : "";
  fail(`no license header: ${list.join(", ")}${more} (run with --fix)`);
} else {
  console.log(`✓ license header in all ${files.length} files`);
}
