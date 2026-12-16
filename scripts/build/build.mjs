#!/usr/bin/env node
// build – the deployable site: src/ → _site/ (ARCHITECTURE §5.6). Deterministic: no timestamps, sorted
// lists, so the same sources give byte-identical output. Steps: clean _site/, copy src/ (no dotfiles; JS/CSS without whole-line comments, D51),
// stamp the app version into app.config.json (the running app knows its own version, §6), stamp VERSION (content hash) and the precache list (every shell file with SHA-256, §6) into sw.js,
// compile the packs and the registry into _site/packs/ (compile-packs.mjs), write the SBOM
// (scripts/build/sbom.mjs --root _site), then check the size budgets (check-size.mjs).
// PNG icons are prebuilt and committed (npm run icons). Without src/sw.js the stamp step is skipped with a note.
//
// Usage:   npm run build [-- --no-size]
//          --no-size  skip the budget check (it runs on its own as npm run size)
// Example: npm run build
// Used by: npm run build, npm run check, CI; skill release
import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { parseArgs } from "node:util";
import {
  contentVersion,
  precacheList,
  sha256,
  stampConfig,
  stampServiceWorker,
  stripComments,
} from "../lib/build.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { appVersion, compileAll } from "./compile-packs.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({ options: { "no-size": { type: "boolean", default: false } } }));
} catch (error) {
  fail(`${error.message} – see --help`);
}

const src = join(repoRoot, "src");
const site = join(repoRoot, "_site");

// Relative paths with "/" of every file below dir, dotfiles skipped, sorted
async function listFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(full)));
    else if (entry.isFile()) files.push(relative(src, full).split(sep).join("/"));
  }
  return files.sort();
}

const paths = await listFiles(src).catch(() => fail("folder not found: src"));
const contents = new Map();
for (const path of paths) contents.set(path, await readFile(join(src, path)));
for (const path of paths) {
  if (!/\.(m?js|css)$/.test(path)) continue;
  try {
    contents.set(path, Buffer.from(stripComments(contents.get(path).toString("utf8"), path)));
  } catch (error) {
    fail(error.message);
  }
}
if (contents.has("app.config.json")) {
  try {
    contents.set(
      "app.config.json",
      Buffer.from(stampConfig(contents.get("app.config.json").toString("utf8"), appVersion())),
    );
  } catch (error) {
    fail(error.message);
  }
}
let packCount = 0;
try {
  for (const [path, data] of compileAll().files) {
    if (contents.has(path)) fail(`src/${path} collides with a compiled pack file`);
    contents.set(path, data);
    packCount++;
  }
} catch (error) {
  fail(error.message);
}
paths.push(...[...contents.keys()].filter((p) => p.startsWith("packs/")));
paths.sort();
const files = paths.map((path) => ({ path, sha256: sha256(contents.get(path)) }));

const version = contentVersion(files);
let note = "no src/sw.js – VERSION not stamped";
if (contents.has("sw.js")) {
  const precache = precacheList(files);
  try {
    contents.set(
      "sw.js",
      Buffer.from(stampServiceWorker(contents.get("sw.js").toString("utf8"), { version, precache })),
    );
  } catch (error) {
    fail(error.message);
  }
  note = `sw.js stamped, precache ${precache.length} files`;
}

await rm(site, { recursive: true, force: true });
for (const [path, data] of contents) {
  const target = join(site, ...path.split("/"));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
}
console.log(`✓ _site/: ${paths.length} files (${packCount} in packs/) · VERSION ${version} · ${note}`);

// The other steps are scripts of their own; run them with this Node, output passes through
const run = (script, args = []) => {
  try {
    execFileSync(process.execPath, [join(repoRoot, "scripts/build", script), ...args], {
      cwd: repoRoot,
      stdio: "inherit",
    });
  } catch {
    process.exit(1); // the step already printed its error
  }
};
run("sbom.mjs", ["--root", "_site"]);
if (!values["no-size"]) run("check-size.mjs");
