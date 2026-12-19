#!/usr/bin/env node
// new-pack – scaffold a pack that passes `npm run validate` right away (ARCHITECTURE §5, CONTRIBUTING "Packs").
// Writes the minimal files of one pack kind with every required field, a version of 0.1.0, minApp = the
// current app version and TODO markers where the author has to fill in content. Never overwrites a pack.
//   language <locale>         packs/languages/<locale>/pack.yaml + categories/greetings.yaml (one sample card)
//   addon <lang>-<slug>       packs/addons/<id>/addon.yaml + categories/<slug>.yaml; extends <lang> (must exist)
//   design <id>               packs/designs/<id>/design.yaml with the tokens of the default design (contrast ok)
//   ui <locale>               packs/ui/<locale>.yaml: app.name set, every other en.yaml key as a comment
//                             (uncomment while translating, so the coverage stays honest)
//
// Usage:   npm run new-pack -- <language|addon|design|ui> <id> [--author <github handle>] [--root <packs dir>]
//          --author  GitHub handle for `authors` (default: your-github-handle, replace it)
//          --root    packs folder (default packs/; tests use a temporary copy)
// Example: npm run new-pack -- language it --author octocat
// Used by: skill new-pack, CONTRIBUTING.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { parse } from "yaml";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { KIND_DIR } from "../lib/compile.mjs";

helpFrom(import.meta.url);
let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: { author: { type: "string" }, root: { type: "string" } },
  });
} catch (error) {
  fail(error.message);
}
const { values, positionals } = parsed;
const [kind, id] = positionals;
const root = values.root ?? join(repoRoot, "packs");
const author = values.author ?? "your-github-handle";

const LOCALE = /^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|[0-9]{3}))?$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HANDLE = /^[A-Za-z0-9](-?[A-Za-z0-9]){0,38}$/;

if (!KIND_DIR[kind] || !id || positionals.length > 2)
  fail("usage: npm run new-pack -- <language|addon|design|ui> <id> [--author <handle>]");
if ((kind === "language" || kind === "ui") && !LOCALE.test(id))
  fail(`${id}: a ${kind} pack id is a BCP 47 tag like it, pt-BR or zh-Hant`);
if ((kind === "addon" || kind === "design") && !KEBAB.test(id))
  fail(`${id}: a ${kind} pack id is lowercase-kebab-case like es-travel`);
if (!HANDLE.test(author)) fail(`${author}: --author must be a GitHub handle`);

const appVersion = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version;
// English name of a language for name.en; unknown tags stay as they are
const languageName = (tag) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(tag) ?? tag;
  } catch {
    return tag;
  }
};
const header = (schema, name) =>
  [
    `# yaml-language-server: $schema=${schema}`,
    "schema: 1",
    `id: ${id}`,
    `kind: ${kind}`,
    "version: 0.1.0",
    `minApp: ${appVersion}`,
    `name: { en: ${JSON.stringify(name)} }`,
  ].join("\n");
const footer = [
  "license: CC-BY-SA-4.0",
  `authors: [${author}]`,
  "# Material from elsewhere (compatible license) goes here:",
  '# sources: [{ title: "…", url: "https://…", license: CC-BY-SA-4.0 }]',
].join("\n");

// path relative to the pack folder → content
const files = {};
let base;

if (kind === "language") {
  const name = languageName(id);
  base = join(root, "languages", id);
  files["pack.yaml"] = `${header("../../../schemas/language-pack.schema.yaml", name)}
locale: ${id}
direction: ltr # rtl for Arabic, Hebrew, Persian …
design: default
levels: [A1]
translations: [en] # learner languages; every card needs tr.<lang> for them
categories: [greetings] # order in the app; each id is a file categories/<id>.yaml
# keyboard: [] # extra keys below the input field, e.g. accented letters
answerCheck:
  punctuation: "?!.,;:"
  lenientDiacritics: false
${footer}
`;
  files["categories/greetings.yaml"] = categoryFile("greetings", "Greetings", "👋", [
    "  # Card ids are stable forever: learners' progress is stored under them.",
    "  - id: hello",
    "    level: A1",
    `    term: TODO hello in ${name}`,
    "    tr: { en: hello }",
    "    example:",
    `      text: TODO a short, natural sentence in ${name}`,
    "      tr: { en: TODO its English meaning }",
  ]);
} else if (kind === "addon") {
  const lang = id.split("-")[0];
  const slug = id.slice(lang.length + 1);
  if (!slug) fail(`${id}: an addon id is <language>-<slug>, e.g. es-travel`);
  if (!existsSync(join(root, "languages", lang, "pack.yaml")))
    fail(`${id}: there is no language pack ${lang} to extend (packs/languages/${lang})`);
  const baseCategories =
    parse(readFileSync(join(root, "languages", lang, "pack.yaml"), "utf8")).categories ?? [];
  if (baseCategories.includes(slug))
    fail(`${id}: ${lang} already has a category ${slug}; pick another slug or add cards to that pack`);
  base = join(root, "addons", id);
  files["addon.yaml"] = `${header("../../../schemas/addon-pack.schema.yaml", `TODO ${slug}`)}
extends: ${lang}
categories: [${slug}] # each id is a file categories/<id>.yaml; none may exist in ${lang} already
${footer}
`;
  files[`categories/${slug}.yaml`] = categoryFile(slug, `TODO ${slug}`, "📦", [
    "  # Card ids are stable forever: learners' progress is stored under them.",
    `  - id: ${slug}-1`,
    "    level: A1",
    `    term: TODO a word in ${languageName(lang)}`,
    "    tr: { en: TODO its English meaning }",
  ]);
} else if (kind === "design") {
  const defaults = join(root, "designs", "default", "design.yaml");
  if (!existsSync(defaults)) fail(`${defaults}: missing, the design scaffold copies its tokens`);
  const tokens = readFileSync(defaults, "utf8").match(/^tokens:\n(?: {2}.*\n)+/m)?.[0];
  if (!tokens) fail(`${defaults}: no tokens block found`);
  base = join(root, "designs", id);
  files["design.yaml"] = `${header("../../../schemas/design-pack.schema.yaml", `TODO ${id}`)}
# for: [es] # courses this design was made for; any design works with any course
# Colors of the default design; change them, npm run validate checks WCAG contrast (4.5:1 text, 3:1 rest).
${tokens}# Optional: mascot (original SVG, no copyrighted characters), font (woff2, OFL-1.1/Apache-2.0),
# confetti, stickers and texts (jokes per UI language) – see packs/designs/es/design.yaml.
${footer}
`;
} else {
  const en = join(root, "ui", "en.yaml");
  if (!existsSync(en)) fail(`${en}: missing, the UI scaffold lists its keys`);
  const lines = readFileSync(en, "utf8").split("\n");
  const start = lines.indexOf("strings:") + 1;
  if (!start) fail(`${en}: no strings block found`);
  let end = start;
  while (end < lines.length && (lines[end] === "" || lines[end].startsWith(" "))) end++;
  const appName = lines.slice(start, end).find((l) => l.startsWith("  app.name:"));
  if (!appName) fail(`${en}: no app.name key found`);
  const rest = lines
    .slice(start, end)
    .filter((l) => l !== appName)
    .map((l) => (l.trim() ? `  # ${l.slice(2)}` : l));
  base = join(root, "ui");
  files[`${id}.yaml`] = `${header("../../schemas/ui-pack.schema.yaml", languageName(id))}
direction: ltr # rtl for Arabic, Hebrew, Persian …
fallback: en
# answerCheck: { articles: [], lenientDiacritics: false } # rules for answers typed in this language
${footer}
# Keys and {placeholders} follow en.yaml. Translate a line, then remove its "# ". Missing keys fall back to en.
strings:
${appName}
${rest.join("\n").replace(/\n+$/, "")}
`;
}

function categoryFile(catId, name, emoji, cards) {
  return [
    "# yaml-language-server: $schema=../../../../schemas/category.schema.yaml",
    `id: ${catId}`,
    `name: { en: ${JSON.stringify(name)} }`,
    `emoji: ${emoji}`,
    "cards:",
    ...cards,
    "",
  ].join("\n");
}

// Paths relative to the working directory; outside it (temp trees in tests) the absolute path
const label = (file) => {
  const rel = relative(process.cwd(), file);
  return rel && !rel.startsWith("..") ? rel : file;
};
const targets = Object.keys(files).map((f) => join(base, f));
const taken = targets.find((t) => existsSync(t)) ?? (kind !== "ui" && existsSync(base) ? base : null);
if (taken) fail(`${label(taken)}: exists already – change that pack instead`);
for (const [file, content] of Object.entries(files)) {
  const target = join(base, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  console.log(`+ ${label(target)}`);
}
console.log("Next: replace the TODOs, then npm run validate (CONTRIBUTING.md, Packs).");
