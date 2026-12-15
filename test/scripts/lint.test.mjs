// Tests for the Biome sink ban (scripts/lint/no-dom-sinks.grit, ARCHITECTURE §12). The probe files live in
// the OS temp dir: a file with banned code inside the repo would fail `npm run lint`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { repoRoot } from "../../scripts/lib/cli.mjs";

const biome = join(repoRoot, "node_modules", ".bin", "biome");
const skip = existsSync(biome) ? false : "Biome not installed (npm ci)";

// Lints one snippet with the repo config; returns the 1-based lines that got a plugin diagnostic
async function bannedLines(code) {
  const dir = await mkdtemp(join(tmpdir(), "flla-lint-"));
  try {
    const file = join(dir, "probe.js");
    await writeFile(file, code);
    const run = spawnSync(
      biome,
      ["lint", "--config-path", join(repoRoot, "biome.json"), "--max-diagnostics=50", file],
      { encoding: "utf8" },
    );
    const out = run.stdout + run.stderr;
    return [...out.matchAll(/probe\.js:(\d+):\d+ plugin/g)].map((m) => Number(m[1]));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("sink ban flags every banned call, one per line", { skip }, async () => {
  const code = [
    "const n = document.body;",
    'n.innerHTML = "<b>x</b>";',
    'n.outerHTML += "y";',
    'n.insertAdjacentHTML("beforeend", "z");',
    'n.setHTMLUnsafe("z");',
    'document.createRange().createContextualFragment("z");',
    'document.write("a");',
    'document.writeln("a");',
    'const f = new Function("return 1");',
    'const g = Function("return 1");',
    'setTimeout("f()", 10);',
    'setInterval("f()", 10);',
    "export { f, g };",
  ].join("\n");
  assert.deepEqual(await bannedLines(code), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test("sink ban leaves safe DOM code alone", { skip }, async () => {
  const code = [
    "const n = document.body;",
    'n.textContent = "<b>x</b>";',
    "const html = n.innerHTML;",
    "setTimeout(() => n.focus(), 10);",
    "export { html };",
  ].join("\n");
  assert.deepEqual(await bannedLines(code), []);
});
