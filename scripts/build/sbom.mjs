#!/usr/bin/env node
// sbom – Software Bill of Materials of the web app as CycloneDX 1.6 JSON (ARCHITECTURE §12, D21).
// Lists every shipped file with SHA-256, every npm package from the lockfile (dev-only ones with scope
// "excluded"), and states that the app has no further runtime dependencies. No dependencies.
// Deterministic: the timestamp is the source date (SOURCE_DATE_EPOCH, else the HEAD commit time),
// so the same commit gives the same bytes. Packs as "data" components follow with the compiler (phase 2).
//
// Usage:   npm run sbom [-- --root <folder>] [-- --out <file>|-]
//          --root  folder that is deployed, relative to the repo root (default src; the build uses _site)
//          --out   target file (default _site/sbom.cdx.json); "-" prints to stdout
// Example: npm run sbom -- --out tmp/sbom.cdx.json
// Used by: npm run sbom, later scripts/build/build.mjs; skill release
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { buildSbom } from "../lib/sbom.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({
    options: {
      root: { type: "string", default: "src" },
      out: { type: "string", default: "_site/sbom.cdx.json" },
    },
  }));
} catch (error) {
  fail(`${error.message} – see --help`);
}

const root = resolve(repoRoot, values.root);
const out = values.out === "-" ? null : resolve(repoRoot, values.out);
const readJson = async (file) => JSON.parse(await readFile(join(repoRoot, file), "utf8"));

// Every file below root except dotfiles and the SBOM itself (it cannot list its own hash)
async function listFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(full)));
    else if (entry.isFile() && full !== out) {
      const sha256 = createHash("sha256")
        .update(await readFile(full))
        .digest("hex");
      files.push({ path: relative(root, full).split(sep).join("/"), sha256 });
    }
  }
  return files;
}

function sourceDate() {
  let seconds = process.env.SOURCE_DATE_EPOCH;
  if (!seconds) {
    try {
      seconds = execFileSync("git", ["log", "-1", "--format=%ct"], {
        cwd: repoRoot,
        encoding: "utf8",
      }).trim();
    } catch {
      return null; // no git (e.g. a source tarball): no timestamp rather than a random one
    }
  }
  if (!/^\d+$/.test(seconds)) fail(`SOURCE_DATE_EPOCH is not a number: "${seconds}"`);
  return new Date(Number(seconds) * 1000).toISOString().replace(".000Z", "Z");
}

let files;
try {
  files = await listFiles(root);
} catch {
  fail(`folder not found: ${values.root}`);
}
const pkg = await readJson("package.json");
const lock = await readJson("package-lock.json").catch(() =>
  fail("package-lock.json missing – run npm install"),
);
const sbom = buildSbom({
  pkg,
  lock,
  files,
  timestamp: sourceDate(),
  tool: { name: "scripts/build/sbom.mjs", version: pkg.version },
});
const text = `${JSON.stringify(sbom, null, 2)}\n`;

if (!out) {
  process.stdout.write(text);
} else {
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, text);
  const npm = sbom.components;
  const dev = npm.filter((c) => c.scope === "excluded").length;
  const runtime = sbom.dependencies[0].dependsOn.length;
  const counts = `files ${files.length} · runtime deps ${runtime} · dev packages ${dev} · other packages ${npm.length - dev - runtime}`;
  console.log(`✓ ${relative(repoRoot, out)} (CycloneDX ${sbom.specVersion}): ${counts}`);
}
