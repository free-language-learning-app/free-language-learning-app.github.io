#!/usr/bin/env node
// import-legacy – cards from the earlier one-language apps (¡Vamos! = spanish-learning-app,
// Cheerio! = english-learning-app) into language packs, in both directions (D35):
// packs/languages/<lang>/categories/*.yaml (term in <lang>, tr.de) and packs/languages/de/… (term in
// German, tr.<lang> for every imported language). Reads src/**/woerter.js + woerter-extra.js (cards
// by theme) and wortlisten-daten.js + beispielsaetze.js (word lists by part of speech, A1/A2, D52) of
// each app checkout (plain data modules of the maintainer's own repos). Ids of cards already in the
// files stay; cards missing in the source are reported (they need `retired`, never a silent drop).
// Updates `categories` in an existing pack.yaml; raise the pack `version` by hand.
//
// Usage:   node scripts/build/import-legacy.mjs --es <checkout> --en <checkout> [--dry-run]
// Example: node scripts/build/import-legacy.mjs --es ../spanish-learning-app --en ../english-learning-app
// Used by: skill new-pack (re-import after new words in the old apps)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Document, isMap, isSeq, parse, parseDocument, visit } from "yaml";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import {
  assignIds,
  buildDirection,
  categoryDocument,
  indexIds,
  readPairs,
  readWordLists,
} from "../lib/legacy.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: { es: { type: "string" }, en: { type: "string" }, "dry-run": { type: "boolean" } },
});
const langs = ["es", "en"].filter((l) => values[l]);
if (langs.length === 0)
  fail("usage: node scripts/build/import-legacy.mjs --es <checkout> [--en <checkout>] [--dry-run]");

// src/**/<name> without node_modules, _site, .git
function find(dir, name) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "_site", ".git"].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isFile() && entry.name === name) return path;
    if (entry.isDirectory()) {
      const hit = find(path, name);
      if (hit) return hit;
    }
  }
  return null;
}

async function loadApp(checkout) {
  const src = join(resolve(checkout), "src");
  if (!existsSync(src)) fail(`${checkout}: no src/ folder`);
  const names = ["woerter.js", "woerter-extra.js", "wortlisten-daten.js", "beispielsaetze.js"];
  const files = names.map((name) => find(src, name));
  const missing = names.filter((_, i) => !files[i]);
  if (missing.length) fail(`${checkout}: ${missing.join(", ")} not found under src/`);
  const [{ woerter }, { woerterExtra }, { listen }, { beispielsaetze }] = await Promise.all(
    files.map((file) => import(pathToFileURL(file))),
  );
  return [...readPairs([woerter, woerterExtra]), ...readWordLists(listen, beispielsaetze)];
}

const pairsByLang = {};
for (const lang of langs) pairsByLang[lang] = await loadApp(values[lang]);

const header = "# yaml-language-server: $schema=../../../../schemas/category.schema.yaml\n";
const dryRun = values["dry-run"];

function writePack(packId, categories) {
  const dir = join(repoRoot, "packs", "languages", packId);
  const catDir = join(dir, "categories");
  const files = existsSync(catDir)
    ? readdirSync(catDir)
        .filter((n) => n.endsWith(".yaml"))
        .map((file) => parse(readFileSync(join(catDir, file), "utf8")))
    : [];
  const existing = indexIds(files);
  const before = new Set(files.flatMap((data) => (data.cards ?? []).map((card) => card.id)));
  const reserved = new Set(before);
  const packFile = join(dir, "pack.yaml");
  const packText = readIfThere(packFile); // no exists-check before the later write (file-system-race)
  const pack = packText === null ? null : parseDocument(packText);
  for (const { id } of pack?.toJS().retired ?? []) reserved.add(id);

  const result = assignIds(categories, existing, reserved);
  const after = new Set(result.flatMap((c) => c.cards.map((card) => card.id)));
  const gone = [...before].filter((id) => !after.has(id));
  const added = [...after].filter((id) => !before.has(id)).length;
  const count = after.size;
  console.log(`${packId}: ${result.length} categories, ${count} cards (${added} new)`);
  if (gone.length)
    console.log(
      `  ⚠ ${gone.length} card ids no longer in the source – add them to retired: ${gone.slice(0, 8).join(", ")}${gone.length > 8 ? " …" : ""}`,
    );
  if (dryRun) return;

  mkdirSync(catDir, { recursive: true });
  for (const category of result) {
    const doc = new Document(categoryDocument(category));
    // short maps and lists on one line, like the example in ARCHITECTURE §5.2
    visit(doc, {
      Pair(_, pair) {
        if (["name", "tr", "term"].includes(pair.key?.value) && (isMap(pair.value) || isSeq(pair.value)))
          pair.value.flow = true;
      },
    });
    const text = doc.toString({ lineWidth: 0 });
    writeFileSync(join(catDir, `${category.id}.yaml`), header + text);
    written.push(join(catDir, `${category.id}.yaml`));
  }
  if (pack) {
    const list = pack.createNode(result.map((c) => c.id));
    list.flow = true;
    pack.set("categories", list);
    writeFileSync(packFile, pack.toString({ lineWidth: 0 }));
    written.push(packFile);
  } else console.log(`  ⚠ ${packId}: no pack.yaml yet – write it (ARCHITECTURE §5.2)`);
}

const written = [];
for (const lang of langs) writePack(lang, buildDirection({ [lang]: pairsByLang[lang] }, lang));
writePack("de", buildDirection(pairsByLang, "de"));
// Biome formats the files, so the import and `npm run format` give the same bytes
if (written.length) {
  const biome = join(repoRoot, "node_modules", "@biomejs", "biome", "bin", "biome");
  execFileSync(process.execPath, [biome, "format", "--write", ...written], { stdio: "ignore" });
}

function readIfThere(file) {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}
