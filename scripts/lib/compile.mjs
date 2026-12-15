// Pure pack compiler for the build and the dev server (ARCHITECTURE §5.6 steps 2–3): parsed pack data →
// minified JSON with a content-hashed path, and the registry packs/index.json. No file access here.
// Deterministic: object keys are sorted, so the same pack always gives the same bytes and the same hash.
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

// pack → { path: "packs/<kind>/<id>-<sha8>.json", data: Buffer, entry } (entry = one registry row)
// options.reference: strings of ui/en, for the coverage of UI packs
export function compilePack(pack, { reference } = {}) {
  const dir = KIND_DIR[pack.kind];
  if (!dir) throw new Error(`unknown pack kind: ${pack.kind}`);
  const data = Buffer.from(canonicalJson(pack));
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
    assets: [],
  };
  for (const key of ["extends", "for", "levels", "changes"])
    if (pack[key] !== undefined) entry[key] = pack[key];
  if (pack.kind === "ui") entry.coverage = { [pack.id]: uiCoverage(pack.strings, reference ?? pack.strings) };
  return { path: `packs/${url}`, data, entry };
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
