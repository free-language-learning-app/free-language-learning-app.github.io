// Pure helpers for scripts/build/build.mjs (ARCHITECTURE §5.6, §6): which files the service worker
// precaches, the content hash VERSION, and stamping both into sw.js. No file access here.
import { createHash } from "node:crypto";

export const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// Files the service worker must not precache: itself (it cannot hold its own hash, and the browser
// fetches it anyway), the SBOM (not part of the app) and packs (cached per pack with their own hashes, §5.7).
// Manifest screenshots are only shown by the online install dialog; precaching them would cost every
// install ~55 KB for nothing; the same holds for social.png, which only link previews fetch. robots.txt and sitemap.xml are for crawlers only.
export function isPrecached(path) {
  return (
    path !== "sw.js" &&
    path !== "sbom.cdx.json" &&
    path !== "robots.txt" &&
    path !== "sitemap.xml" &&
    !path.startsWith("packs/") &&
    !path.startsWith("screenshots/")
  );
}

const byPath = (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

// files: [{ path, sha256 }] → sorted precache list [{ url, sha256 }], urls relative to the scope
export function precacheList(files) {
  return files
    .filter((f) => isPrecached(f.path))
    .sort(byPath)
    .map((f) => ({ url: f.path, sha256: f.sha256 }));
}

// One hash over all shipped files (incl. the unstamped sw.js), so VERSION changes exactly when any
// content does and a rebuild of the same sources never shows learners an update (§5.6).
export function contentVersion(files) {
  const lines = [...files].sort(byPath).map((f) => `${f.sha256}  ${f.path}\n`);
  return sha256(lines.join("")).slice(0, 16);
}

// sw.js marks the two lines the build replaces, so the dev server can serve it unchanged:
//   const VERSION = "dev"; // @build:version
//   const PRECACHE = []; // @build:precache
const MARKERS = {
  version: /^(\s*)const VERSION = .*; \/\/ @build:version$/m,
  precache: /^(\s*)const PRECACHE = .*; \/\/ @build:precache$/m,
};

export function stampServiceWorker(source, { version, precache }) {
  for (const [name, pattern] of Object.entries(MARKERS)) {
    const count = (source.match(new RegExp(pattern.source, "gm")) ?? []).length;
    if (count !== 1) throw new Error(`sw.js needs exactly one "// @build:${name}" line, found ${count}`);
  }
  return source
    .replace(
      MARKERS.version,
      (_, indent) => `${indent}const VERSION = ${JSON.stringify(version)}; // @build:version`,
    )
    .replace(
      MARKERS.precache,
      (_, indent) => `${indent}const PRECACHE = ${JSON.stringify(precache)}; // @build:precache`,
    );
}

// app.config.json text → the same JSON with the app version (package.json) in `version`. The shell is
// precached, so the running app knows its own version even when the registry online is already newer;
// the minApp rule needs exactly that (§6: packs never outrun the app).
export function stampConfig(source, version) {
  const config = JSON.parse(source);
  if (config === null || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("app.config.json must be a JSON object");
  }
  return `${JSON.stringify({ ...config, version }, null, 2)}\n`;
}

// Shipped JS and CSS without whole-line comments (D51): they are about a third of the gzipped shell, and the
// sources keep explaining *why* at full length. A comment line becomes an empty line, so line numbers in
// error reports still match src/. Trailing comments stay (sw.js markers live there). No parser: JS lines
// are only blanked outside multi-line template literals, and a file whose backticks do not balance (e.g.
// a backtick in a regex) fails the build instead of being changed wrongly.
export function stripComments(source, path) {
  if (path.endsWith(".css")) {
    if (/["'][^"'\n]*\/\*/.test(source)) throw new Error(`${path}: "/*" inside a CSS string, cannot strip`);
    return source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ""));
  }
  if (!/\.m?js$/.test(path)) return source;
  let inTemplate = false;
  const lines = source.split("\n").map((line) => {
    if (!inTemplate && /^\s*\/\//.test(line)) return "";
    inTemplate = scanLine(line, inTemplate, path);
    return line;
  });
  if (inTemplate) throw new Error(`${path}: unbalanced template literal, cannot strip comments`);
  return lines.join("\n");
}

// Walks one line of code and returns whether a template literal is still open at its end. Quotes open a
// string only for this line; "//" outside strings ends the code. ${…} nesting is not tracked: a backtick
// inside ${} would flip the state and fail the balance check, which is the safe side.
function scanLine(line, inTemplate, path) {
  let quote = inTemplate ? "`" : null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === "/" && line[i + 1] === "/") break;
    else if (c === '"' || c === "'" || c === "`") quote = c;
  }
  if (quote === '"' || quote === "'")
    throw new Error(`${path}: unclosed string on a line, cannot strip comments`);
  return quote === "`";
}
