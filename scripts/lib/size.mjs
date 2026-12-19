// Size budgets of ARCHITECTURE §15 as data plus a pure checker for scripts/build/check-size.mjs.
// The first-visit budget (500 KB) is not checked on its own: the file budgets add up to it (§15).
const KB = 1024;

// Pack files are packs/<kind>/<id>-<sha8>.json, their assets packs/<kind>/<id>/<name>-<sha8>.<ext> (§5.6)
const PACK = /^packs\/([a-z]+)\/([^/]+?)(?:-[0-9a-f]{8}\.json|\/.+)$/;
const packOf = (path, kind) => {
  const m = PACK.exec(path);
  return m && m[1] === kind ? m[2] : null;
};
const isFont = (path) => /\.(woff2?|ttf|otf)$/.test(path);

// One language pack file (gzip); a larger pack is split by learner language when compiled (§5.6, D53)
export const LANGUAGE_FILE_LIMIT = 250 * KB;

// match(path) → group key (string) or null; per: "file" (every file alone), "group" (sum per key), "all" (sum)
export const BUDGETS = [
  {
    name: "icons/logo.svg",
    measure: "bytes",
    per: "file",
    limit: 2 * KB,
    match: (p) => (p === "icons/logo.svg" ? "" : null),
  },
  {
    name: "PNG icons",
    measure: "bytes",
    per: "all",
    limit: 20 * KB,
    match: (p) => (/^icons\/.+\.png$/.test(p) ? "" : null),
  },
  {
    name: "screenshots (manifest + social)",
    measure: "bytes",
    per: "all",
    limit: 80 * KB,
    match: (p) => (/^screenshots\/.+\.png$/.test(p) ? "" : null),
  },
  {
    name: "app shell (HTML+CSS+JS, gzip)",
    measure: "gzip",
    per: "all",
    limit: 150 * KB,
    match: (p) => (!p.startsWith("packs/") && /\.(html|css|m?js)$/.test(p) ? "" : null),
  },
  { name: "UI pack (gzip)", measure: "gzip", per: "file", limit: 15 * KB, match: (p) => packOf(p, "ui") },
  {
    name: "design pack without font",
    measure: "bytes",
    per: "group",
    limit: 20 * KB,
    match: (p) => (isFont(p) ? null : packOf(p, "designs")),
  },
  {
    name: "font per design",
    measure: "bytes",
    per: "group",
    limit: 80 * KB,
    match: (p) => (isFont(p) ? packOf(p, "designs") : null),
  },
  {
    name: "language pack, one file (gzip)",
    measure: "gzip",
    per: "file",
    limit: LANGUAGE_FILE_LIMIT,
    match: (p) => packOf(p, "languages"),
  },
  {
    name: "language pack, all files (gzip)",
    measure: "gzip",
    per: "group",
    limit: 1000 * KB,
    match: (p) => packOf(p, "languages"),
  },
];

// files: [{ path, bytes, gzip }] → one result per budget that matched any file:
// { name, limit, measure, worst: { label, size }, over: [{ label, size }] }
export function checkBudgets(files, budgets = BUDGETS) {
  const results = [];
  for (const budget of budgets) {
    const sizes = new Map();
    for (const file of files) {
      const key = budget.match(file.path);
      if (key === null) continue;
      const label = budget.per === "file" ? file.path : budget.per === "group" ? key : "total";
      sizes.set(label, (sizes.get(label) ?? 0) + file[budget.measure]);
    }
    if (sizes.size === 0) continue;
    const entries = [...sizes]
      .map(([label, size]) => ({ label, size }))
      .sort((a, b) => b.size - a.size || (a.label < b.label ? -1 : 1));
    results.push({
      name: budget.name,
      limit: budget.limit,
      measure: budget.measure,
      worst: entries[0],
      over: entries.filter((e) => e.size > budget.limit),
    });
  }
  return results;
}

export const formatKb = (bytes) => `${(bytes / KB).toFixed(1)} KB`;
