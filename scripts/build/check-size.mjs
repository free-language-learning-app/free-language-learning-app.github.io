#!/usr/bin/env node
// check-size – size budgets of ARCHITECTURE §15 on the built site; exit 1 if one is exceeded.
// gzip is measured at level 9 (what GitHub Pages serves is close to it). Budgets and rules: scripts/lib/size.mjs.
// Prints one line per budget that applies (largest file or group); budgets with no files yet are skipped.
//
// Usage:   npm run size [-- --root <folder>]
//          --root  folder to check, relative to the repo root (default _site; run npm run build first)
// Example: npm run size -- --root src
// Used by: npm run size, scripts/build/build.mjs, CI; skills frontend, new-pack, release
import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { checkBudgets, formatKb } from "../lib/size.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({ options: { root: { type: "string", default: "_site" } } }));
} catch (error) {
  fail(`${error.message} – see --help`);
}
const root = resolve(repoRoot, values.root);

async function listFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(full)));
    else if (entry.isFile()) {
      const data = await readFile(full);
      files.push({
        path: relative(root, full).split(sep).join("/"),
        bytes: data.length,
        gzip: gzipSync(data, { level: 9 }).length,
      });
    }
  }
  return files;
}

const files = await listFiles(root).catch(() =>
  fail(`folder not found: ${values.root}${values.root === "_site" ? " – run npm run build" : ""}`),
);
const results = checkBudgets(files);
let failed = 0;
for (const r of results) {
  const where =
    r.worst.label && r.worst.label !== "total" && r.worst.label !== r.name ? ` (${r.worst.label})` : "";
  console.log(
    `${r.over.length ? "✗" : "✓"} ${r.name}: ${formatKb(r.worst.size)} / ${formatKb(r.limit)}${where}`,
  );
  for (const o of r.over.slice(1, 6)) console.log(`    also over: ${o.label} ${formatKb(o.size)}`);
  failed += r.over.length;
}
if (results.length === 0) console.log("✓ no files under any budget yet");
if (failed) fail(`${failed} over budget (ARCHITECTURE §15)`);
