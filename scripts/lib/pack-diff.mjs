// Pack changes against a base branch (ARCHITECTURE §5.6 step 1): card ids may only disappear when they are
// listed in `retired`, retired ids stay retired, and a changed pack raises its `version`.
// Pure: files come in as a Map "<path below packs/>" → content; validate-packs reads them from disk or git.
import { createHash } from "node:crypto";
import { parse } from "yaml";
import { canonicalJson } from "./compile.mjs";
import { parseVersion } from "./semver.mjs";

// Manifest file per kind; ui packs are a single file ui/<id>.yaml
const MANIFEST = { languages: "pack.yaml", addons: "addon.yaml", designs: "design.yaml" };
const KIND = { languages: "language", addons: "addon", designs: "design", ui: "ui" };

// "languages/es/categories/food.yaml" → { key: "language es", file: "categories/food.yaml", manifest }
export function packOf(path) {
  const [dir, name, ...rest] = path.split("/");
  if (!KIND[dir] || !name) return null;
  if (dir === "ui") {
    if (rest.length || !name.endsWith(".yaml")) return null;
    return { key: `ui ${name.slice(0, -5)}`, file: name, manifest: true };
  }
  if (!rest.length) return null;
  const file = rest.join("/");
  return { key: `${KIND[dir]} ${name}`, file, manifest: file === MANIFEST[dir] };
}

const parseYaml = (text) => {
  try {
    return parse(text);
  } catch {
    return undefined; // validate-packs reports the YAML error itself
  }
};

// files = Map path → string | Buffer → Map "<kind> <id>" → { version, info, cards: Set, retired: Set, fingerprint }
// The fingerprint covers the parsed content (formatting and comments do not count) without `version`,
// plus every other file (mascot, font) byte for byte.
export function snapshot(files) {
  const parts = new Map();
  for (const path of [...files.keys()].sort()) {
    const where = packOf(path);
    if (!where) continue;
    if (!parts.has(where.key)) parts.set(where.key, { files: [], manifest: undefined, categories: [] });
    const pack = parts.get(where.key);
    const raw = files.get(path);
    if (!where.file.endsWith(".yaml")) {
      pack.files.push([where.file, createHash("sha256").update(raw).digest("hex")]);
      continue;
    }
    const data = parseYaml(raw.toString());
    if (where.manifest) {
      pack.manifest = data;
      const { version, ...rest } = data ?? {};
      pack.files.push([where.file, data === undefined ? raw.toString() : rest]);
    } else {
      pack.files.push([where.file, data === undefined ? raw.toString() : data]);
      if (where.file.startsWith("categories/")) pack.categories.push(data);
    }
  }
  const out = new Map();
  for (const [key, pack] of parts) {
    const ids = (list) => new Set((list ?? []).map((x) => x?.id).filter((id) => typeof id === "string"));
    const m = pack.manifest ?? {};
    out.set(key, {
      version: m.version,
      // For the PR report (lib/pack-report.mjs): what a reader needs to compare packs
      info: {
        name: m.name,
        locale: m.locale,
        extends: m.extends,
        levels: m.levels ?? [],
        categories: m.categories ?? [],
      },
      cards: new Set(pack.categories.flatMap((c) => [...ids(c?.cards)])),
      retired: ids(pack.manifest?.retired),
      fingerprint: createHash("sha256").update(canonicalJson(pack.files)).digest("hex"),
    });
  }
  return out;
}

// -1 | 0 | 1, or null when one side is no plain SemVer (the schema check reports that)
export function compareVersions(a, b) {
  try {
    const [x, y] = [parseVersion(a), parseVersion(b)];
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  } catch {
    return null;
  }
}

const list = (set, max = 5) => {
  const items = [...set].sort();
  return items.length > max
    ? `${items.slice(0, max).join(", ")} … (+${items.length - max})`
    : items.join(", ");
};

// base, head = results of snapshot() → { errors, warnings }
export function checkAgainstBase(base, head) {
  const errors = [];
  const warnings = [];
  for (const [key, old] of base) {
    const now = head.get(key);
    if (!now) {
      warnings.push(`${key}: removed (progress stored under its card ids is orphaned)`);
      continue;
    }
    // Progress is stored under <packId>/<cardId> (§7): an id may go only via `retired`
    const gone = new Set(
      [...old.cards, ...old.retired].filter((id) => !now.cards.has(id) && !now.retired.has(id)),
    );
    if (gone.size) errors.push(`${key}: card id(s) removed without retired: ${list(gone)}`);
    const unretired = new Set([...old.retired].filter((id) => !now.retired.has(id) && now.cards.has(id)));
    if (unretired.size) errors.push(`${key}: retired id(s) used again: ${list(unretired)}`);

    const order = compareVersions(now.version, old.version);
    if (order === null) continue;
    if (order < 0)
      errors.push(`${key}: version ${now.version} is lower than ${old.version} on the base branch`);
    else if (order === 0 && now.fingerprint !== old.fingerprint)
      errors.push(
        `${key}: changed, but version is still ${old.version} – raise it (patch fix, minor content, major breaking)`,
      );
  }
  return { errors, warnings };
}
