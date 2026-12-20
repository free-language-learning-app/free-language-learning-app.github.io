// validate-packs.mjs – check every pack under packs/ (ARCHITECTURE §5, §5.6 step 1).
// 1. Schema (schemas/*.schema.yaml via build/schemas.mjs) for each pack, category and grammar file.
// 2. Semantic checks from lib/packs.mjs: folder/file name = id, category files = categories[], grammar
//    files = grammar[] with one form per person (checkGrammar), card ids
//    unique per pack, retired ids, addon ids and extends (§5.3), design exists, WCAG contrast (§5.4),
//    UI keys and placeholders against ui/en.yaml (§5.5), no remote URLs outside `sources`, mascot SVG allowlist (lib/svg.mjs), raw sizes.
// 3. With --base <git ref> (CI on PRs): against that ref (lib/pack-diff.mjs) – removed card ids must be in
//    `retired`, retired ids stay retired, a changed pack raises its `version`, none lowers it.
// Warnings ("/" in term or tr, D17; "TODO" left from new-pack; UI locales under 100 % of en; removed packs) do not fail. Exit 1 on errors.
// Not here yet: gzip budgets of compiled packs.
//
// Usage: node scripts/build/validate-packs.mjs [--root <packs dir>] [--base <git ref>]   (npm run validate)
//        npm run validate -- --base main
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { parse } from "yaml";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { uiCoverage } from "../lib/compile.mjs";
import { checkAgainstBase, snapshot } from "../lib/pack-diff.mjs";
import { readRef, readTree } from "../lib/pack-files.mjs";
import {
  checkCards,
  checkCategoryFiles,
  checkContrast,
  checkDesignSizes,
  checkGrammar,
  checkPackSet,
  checkPath,
  checkUiStrings,
  findRemoteUrls,
  findTodos,
} from "../lib/packs.mjs";
import { checkSvg } from "../lib/svg.mjs";
import { loadSchemas, validatorFor } from "./schemas.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { root: { type: "string" }, base: { type: "string" } } });
const root = values.root ?? join(repoRoot, "packs");

const ajv = loadSchemas();
const errors = [];
const warnings = [];
// Paths relative to the working directory; outside it (temp trees in tests) the absolute path
const label = (file) => {
  const rel = relative(process.cwd(), file);
  return rel && !rel.startsWith("..") ? rel : file;
};
const report = (file, list, into = errors) => {
  for (const line of list) into.push(`${label(file)}: ${line}`);
};

const dirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => statSync(join(dir, n)).isDirectory())
        .sort()
    : [];
const yamlFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => n.endsWith(".yaml"))
        .sort()
    : [];

// → parsed data or null; schema and parse problems go into errors
function load(file, kind) {
  if (!existsSync(file)) {
    errors.push(`${label(file)}: missing`);
    return null;
  }
  let data;
  try {
    data = parse(readFileSync(file, "utf8"));
  } catch (e) {
    errors.push(`${label(file)}: YAML: ${e.message.split("\n")[0]}`);
    return null;
  }
  const problems = validatorFor(ajv, kind)(data);
  report(file, problems);
  report(file, findRemoteUrls(data));
  report(file, findTodos(data), warnings);
  return problems.length ? null : data;
}

const packs = [];

// Language and addon packs share the card format: categories/<id>.yaml
function cardPack(kind, dir, manifest) {
  for (const id of dirs(join(root, dir))) {
    const base = join(root, dir, id);
    const file = join(base, manifest);
    const data = load(file, kind);
    if (!data) continue;
    if (data.id !== id) errors.push(`${label(file)}: id ${data.id} must equal the folder name ${id}`);
    packs.push({ kind, id: data.id, data });
    const catDir = join(base, "categories");
    const files = yamlFiles(catDir).map((n) => basename(n, ".yaml"));
    report(file, checkCategoryFiles(data.categories, files));
    report(file, checkPath(data.path, data.categories));
    const categories = [];
    for (const name of files) {
      const cat = load(join(catDir, `${name}.yaml`), "category");
      if (cat) categories.push({ file: name, data: cat });
    }
    const cards = checkCards(data, categories);
    report(base, cards.errors);
    report(base, cards.warnings, warnings);
    if (kind !== "language") continue;
    // Grammar tables (§5.2): grammar/<id>.yaml, listed in pack.grammar
    const grammarDir = join(base, "grammar");
    const tableFiles = yamlFiles(grammarDir).map((n) => basename(n, ".yaml"));
    report(file, checkCategoryFiles(data.grammar, tableFiles, "grammar"));
    const tables = [];
    for (const name of tableFiles) {
      const table = load(join(grammarDir, `${name}.yaml`), "grammar");
      if (table) tables.push({ file: name, data: table });
    }
    report(base, checkGrammar(tables));
  }
}

cardPack("language", "languages", "pack.yaml");
cardPack("addon", "addons", "addon.yaml");

for (const id of dirs(join(root, "designs"))) {
  const base = join(root, "designs", id);
  const file = join(base, "design.yaml");
  const data = load(file, "design");
  if (!data) continue;
  if (data.id !== id) errors.push(`${label(file)}: id ${data.id} must equal the folder name ${id}`);
  packs.push({ kind: "design", id: data.id, data });
  report(file, checkContrast(data.tokens));
  const sizes = { yaml: statSync(file).size };
  if (data.mascot) {
    const svg = join(base, data.mascot.file);
    if (!existsSync(svg)) errors.push(`${label(svg)}: missing`);
    else {
      const { bytes, problems } = checkSvg(readFileSync(svg, "utf8"));
      sizes.mascot = bytes;
      report(svg, problems);
    }
  }
  if (data.font) {
    const font = join(base, data.font.file);
    if (!existsSync(font)) errors.push(`${label(font)}: missing`);
    else sizes.font = statSync(font).size;
  }
  report(base, checkDesignSizes(sizes));
}

const uiDir = join(root, "ui");
const uiPacks = [];
for (const name of yamlFiles(uiDir)) {
  const file = join(uiDir, name);
  const data = load(file, "ui");
  if (!data) continue;
  const id = basename(name, ".yaml");
  if (data.id !== id) errors.push(`${label(file)}: id ${data.id} must equal the file name ${id}`);
  packs.push({ kind: "ui", id: data.id, data });
  uiPacks.push({ file, data });
}
const reference = uiPacks.find((p) => p.data.id === "en")?.data.strings;
if (reference)
  for (const { file, data } of uiPacks)
    if (data.id !== "en") {
      report(file, checkUiStrings(data.strings, reference));
      // Missing keys fall back (§5.5), so a gap is a warning: it shows in the registry's coverage
      const percent = uiCoverage(data.strings, reference);
      const missing = Object.keys(reference).filter((k) => !Object.hasOwn(data.strings ?? {}, k));
      if (missing.length)
        warnings.push(
          `${label(file)}: ${percent} % of en translated, missing ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ` … (+${missing.length - 5})` : ""}`,
        );
    }

const set = checkPackSet(packs);
errors.push(...set.errors);
warnings.push(...set.warnings);

if (values.base) {
  let baseFiles;
  try {
    baseFiles = readRef(root, values.base);
  } catch (error) {
    fail(error.message);
  }
  const diff = checkAgainstBase(snapshot(baseFiles), snapshot(readTree(root)));
  errors.push(...diff.errors.map((e) => `${e} (against ${values.base})`));
  warnings.push(...diff.warnings.map((w) => `${w} (against ${values.base})`));
}

for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.error(`✗ ${e}`);
if (errors.length) {
  console.error(`✗ ${errors.length} error(s) in ${label(root)}`);
  process.exit(1);
}
console.log(
  `✓ ${packs.length} pack(s) valid in ${label(root)}${warnings.length ? `, ${warnings.length} warning(s)` : ""}`,
);
