// Pure pack compiler for the build and the dev server (ARCHITECTURE §5.6 steps 2–3): parsed pack data →
// minified JSON with a content-hashed path, and the registry packs/index.json. No file access here.
// Deterministic: object keys are sorted, so the same pack always gives the same bytes and the same hash.
import { gzipSync } from "node:zlib";
import { sha256 } from "./build.mjs";

// Folder under packs/ per pack kind; ids are only unique per kind (§5.6)
export const KIND_DIR = { language: "languages", addon: "addons", design: "designs", ui: "ui" };

// JSON with sorted object keys (arrays keep their order), no whitespace
export function canonicalJson(value) {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}

// Percent of the reference keys a UI pack translates, rounded down so 99.6 % never reads as complete
export function uiCoverage(strings = {}, reference = {}) {
  const keys = Object.keys(reference);
  if (keys.length === 0) return 100;
  const done = keys.filter((k) => Object.hasOwn(strings, k)).length;
  return Math.floor((done * 100) / keys.length);
}

// Percent of cards that carry a translation, per learner language, rounded down like uiCoverage.
// categories = compiled category objects, translations = the pack's (or, for an addon, its base's) list.
export function cardCoverage(categories = [], translations = []) {
  const cards = categories.flatMap((c) => c.cards ?? []);
  return Object.fromEntries(
    translations.map((lang) => [
      lang,
      cards.length === 0
        ? 100
        : Math.floor((cards.filter((card) => card.tr?.[lang] !== undefined).length * 100) / cards.length),
    ]),
  );
}

// One asset file (mascot, font) → { path, data, file } with file = { url, bytes, sha256 } for the registry.
// Copied as it is (§5.6): packs/<kind>/<packId>/<name>-<sha8>.<ext>
export function compileAsset(kind, packId, fileName, data) {
  const dot = fileName.lastIndexOf(".");
  const hash = sha256(data);
  const url = `${KIND_DIR[kind]}/${packId}/${fileName.slice(0, dot)}-${hash.slice(0, 8)}${fileName.slice(dot)}`;
  return { path: `packs/${url}`, data, file: { url, bytes: data.length, sha256: hash } };
}

// Design fields that point to an asset file (§5.4)
export const ASSET_FIELDS = ["mascot", "font"];

// gzip at level 9, as the size check measures it (scripts/build/check-size.mjs)
export const gzipBytes = (data) => gzipSync(data, { level: 9 }).length;

// Split of a language pack by learner language (§5.6, D53): the base keeps every card without `tr` and
// without `example.tr`; one file per learner language holds those, keyed by card id (unique per pack, §7).
// → { base, parts: { <lang>: { id, lang, cards: { <cardId>: { tr?, example? } } } } }
export function splitByTranslation(pack) {
  const parts = Object.fromEntries((pack.translations ?? []).map((lang) => [lang, {}]));
  const categories = (pack.categories ?? []).map((category) => ({
    ...category,
    cards: (category.cards ?? []).map((card) => {
      const { tr, example, ...rest } = card;
      for (const [lang, cards] of Object.entries(parts)) {
        const own = {};
        if (tr?.[lang] !== undefined) own.tr = tr[lang];
        if (example?.tr?.[lang] !== undefined) own.example = example.tr[lang];
        if (Object.keys(own).length) cards[card.id] = own;
      }
      if (!example) return rest;
      const { tr: _, ...exampleRest } = example;
      return { ...rest, example: exampleRest };
    }),
  }));
  return {
    base: { ...pack, categories },
    parts: Object.fromEntries(
      Object.entries(parts).map(([lang, cards]) => [lang, { id: pack.id, lang, cards }]),
    ),
  };
}

// pack → { path: "packs/<kind>/<id>-<sha8>.json", data: Buffer, entry, assets } (entry = one registry row)
// options.reference:    strings of ui/en, for the coverage of UI packs
// options.categories:   language/addon – parsed categories/<id>.yaml; embedded in the order of pack.categories
// options.grammar:      language – parsed grammar/<id>.yaml; embedded in the order of pack.grammar (§5.2)
// options.translations: learner languages for the card coverage (default pack.translations; addons pass their base's)
// options.files:        design – { "<file name>": Buffer } for mascot.file and font.file
// options.splitAbove:   language – gzip bytes; a larger pack is split by learner language (D53): the pack file
//                       is the base, entry.translationFiles lists packs/languages/<id>/tr-<lang>-<sha8>.json
// In the compiled design, mascot/font carry `url` (relative to packs/, like the registry) instead of `file`;
// the asset hashes are part of the pack bytes, so a new mascot also gives the pack a new url.
export function compilePack(
  pack,
  { reference, categories, grammar, translations, files = {}, splitAbove } = {},
) {
  const dir = KIND_DIR[pack.kind];
  if (!dir) throw new Error(`unknown pack kind: ${pack.kind}`);
  const out = { ...pack };
  const assets = [];
  if (pack.kind === "language" || pack.kind === "addon") {
    const byId = new Map((categories ?? []).map((c) => [c.id, c]));
    out.categories = (pack.categories ?? []).map((id) => {
      if (!byId.has(id)) throw new Error(`${pack.kind} ${pack.id}: category ${id} is missing`);
      return byId.get(id);
    });
  }
  if (pack.kind === "language" && pack.grammar) {
    const byId = new Map((grammar ?? []).map((g) => [g.id, g]));
    out.grammar = pack.grammar.map((id) => {
      if (!byId.has(id)) throw new Error(`language ${pack.id}: grammar table ${id} is missing`);
      return byId.get(id);
    });
  }
  for (const field of pack.kind === "design" ? ASSET_FIELDS : []) {
    if (!pack[field]) continue;
    const { file, ...rest } = pack[field];
    if (!Object.hasOwn(files, file)) throw new Error(`design ${pack.id}: ${field} file ${file} is missing`);
    const asset = compileAsset(pack.kind, pack.id, file, files[file]);
    assets.push(asset);
    out[field] = { ...rest, url: asset.file.url };
  }
  let data = Buffer.from(canonicalJson(out));
  const translationFiles = [];
  if (pack.kind === "language" && splitAbove !== undefined && gzipBytes(data) > splitAbove) {
    const { base, parts } = splitByTranslation(out);
    data = Buffer.from(canonicalJson(base));
    for (const [lang, part] of Object.entries(parts).sort(([a], [b]) => (a < b ? -1 : 1))) {
      const asset = compileAsset(pack.kind, pack.id, `tr-${lang}.json`, Buffer.from(canonicalJson(part)));
      assets.push(asset);
      translationFiles.push({ lang, ...asset.file });
    }
  }
  const hash = sha256(data);
  const url = `${dir}/${pack.id}-${hash.slice(0, 8)}.json`;
  const entry = {
    id: pack.id,
    kind: pack.kind,
    version: pack.version,
    minApp: pack.minApp,
    name: pack.name,
    url,
    bytes: data.length,
    sha256: hash,
    // Sorted by url so the registry stays byte-identical whatever order the fields come in
    assets: assets
      .filter((a) => !translationFiles.some((f) => f.url === a.file.url))
      .map((a) => a.file)
      .sort((a, b) => (a.url < b.url ? -1 : 1)),
  };
  if (translationFiles.length) entry.translationFiles = translationFiles;
  for (const key of ["extends", "for", "levels", "design", "changes"])
    if (pack[key] !== undefined) entry[key] = pack[key];
  if (pack.kind === "ui") entry.coverage = { [pack.id]: uiCoverage(pack.strings, reference ?? pack.strings) };
  if (pack.kind === "language" || pack.kind === "addon")
    entry.coverage = cardCoverage(out.categories, translations ?? pack.translations ?? []);
  return { path: `packs/${url}`, data, entry, assets };
}

const KIND_ORDER = Object.keys(KIND_DIR);

// appVersion + compiled packs → { path: "packs/index.json", data, registry }; rows sorted by kind, then id
export function compileRegistry(appVersion, compiled) {
  const packs = compiled
    .map((c) => c.entry)
    .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || (a.id < b.id ? -1 : 1));
  const registry = { schema: 1, app: { version: appVersion }, packs };
  return { path: "packs/index.json", data: Buffer.from(canonicalJson(registry)), registry };
}
