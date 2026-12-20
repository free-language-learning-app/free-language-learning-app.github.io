#!/usr/bin/env node
// card-translations – add a learner language to a language pack in batches: --list writes a TSV of the cards
// still missing it (id, term, example), you fill in columns 2 and 3 (term alternatives with " | "), --apply
// writes them into the category files (formatting kept; run npm run format after). Raise the pack version and
// add the language to `translations` yourself.
//
// Usage:   node scripts/build/card-translations.mjs --pack <id> --lang <locale> --list [--levels A1,A2] [--categories a,b] [--out <file>]
//          node scripts/build/card-translations.mjs --pack <id> --lang <locale> --apply <file.tsv>
// Example: node scripts/build/card-translations.mjs --pack de --lang fr --list --levels A2 --out tmp/de-fr.tsv
// Used by: skill new-pack (reverse directions, e.g. tr.fr in the de pack)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { applyTranslations, missingTranslations, parseTranslationTsv } from "../lib/card-translations.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({
    options: {
      pack: { type: "string" },
      lang: { type: "string" },
      list: { type: "boolean" },
      apply: { type: "string" },
      levels: { type: "string", default: "" },
      categories: { type: "string", default: "" },
      out: { type: "string" },
    },
  }));
} catch (error) {
  fail(error.message);
}
if (!values.pack || !values.lang || values.list === Boolean(values.apply)) {
  fail("needs --pack, --lang and either --list or --apply <file>");
}
const dir = join(repoRoot, "packs/languages", values.pack, "categories");
const split = (s) => s.split(",").filter(Boolean);
const wanted = split(values.categories);
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".yaml") && (wanted.length === 0 || wanted.includes(f.slice(0, -5))))
  .sort();

if (values.list) {
  const lines = [];
  for (const f of files) {
    for (const row of missingTranslations(
      readFileSync(join(dir, f), "utf8"),
      values.lang,
      split(values.levels),
    )) {
      lines.push(`${row.id}\t${row.term}\t${row.example}`);
    }
  }
  if (values.out) writeFileSync(join(repoRoot, values.out), `${lines.join("\n")}\n`);
  else console.log(lines.join("\n"));
  console.log(`${lines.length} card(s) without ${values.lang}${values.out ? ` → ${values.out}` : ""}`);
} else {
  let rows;
  try {
    rows = parseTranslationTsv(readFileSync(values.apply, "utf8"));
  } catch (error) {
    fail(`${values.apply}: ${error.message}`);
  }
  const seen = new Set();
  for (const f of files) {
    const { text, ids } = applyTranslations(readFileSync(join(dir, f), "utf8"), rows, values.lang);
    if (ids.length) writeFileSync(join(dir, f), text);
    for (const id of ids) seen.add(id);
  }
  const unknown = [...rows.keys()].filter((id) => !seen.has(id));
  console.log(`${seen.size} card(s) translated into ${values.lang}`);
  if (unknown.length)
    fail(`unknown ids: ${unknown.slice(0, 10).join(", ")}${unknown.length > 10 ? " …" : ""}`);
}
