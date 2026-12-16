// Base-branch checks (scripts/lib/pack-diff.mjs) and validate-packs --base on a temporary git repository.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkAgainstBase, compareVersions, packOf, snapshot } from "../../scripts/lib/pack-diff.mjs";

const manifest = (version, extra = {}) => stringify({ id: "es", version, categories: ["food"], ...extra });
const food = (...ids) => stringify({ id: "food", cards: ids.map((id) => ({ id, term: id })) });
const files = (version, ids, extra) =>
  new Map([
    ["languages/es/pack.yaml", manifest(version, extra)],
    ["languages/es/categories/food.yaml", food(...ids)],
  ]);
const check = (base, head) => checkAgainstBase(snapshot(base), snapshot(head));

test("packOf maps paths to packs", () => {
  assert.deepEqual(packOf("languages/es/pack.yaml"), {
    key: "language es",
    file: "pack.yaml",
    manifest: true,
  });
  assert.equal(packOf("addons/es-x/categories/a.yaml").key, "addon es-x");
  assert.equal(packOf("designs/default/mascot.svg").manifest, false);
  assert.deepEqual(packOf("ui/de.yaml"), { key: "ui de", file: "de.yaml", manifest: true });
  assert.equal(packOf("README.md"), null);
  assert.equal(packOf("ui/notes.txt"), null);
});

test("compareVersions orders SemVer numerically", () => {
  assert.equal(compareVersions("1.10.0", "1.9.9"), 1);
  assert.equal(compareVersions("1.0.0", "1.0.0"), 0);
  assert.equal(compareVersions("0.9.0", "1.0.0"), -1);
  assert.equal(compareVersions("x", "1.0.0"), null);
});

test("unchanged packs and formatting-only changes pass", () => {
  const base = files("1.0.0", ["a", "b"]);
  assert.deepEqual(check(base, base), { errors: [], warnings: [] });
  const reformatted = new Map(base);
  reformatted.set("languages/es/pack.yaml", `# comment\n${manifest("1.0.0")}`);
  assert.deepEqual(check(base, reformatted).errors, []);
});

test("a content change needs a higher version; a lower one always fails", () => {
  const base = files("1.0.0", ["a"]);
  assert.match(
    check(base, files("1.0.0", ["a", "b"])).errors[0],
    /language es: changed, but version is still 1\.0\.0/,
  );
  assert.deepEqual(check(base, files("1.1.0", ["a", "b"])).errors, []);
  assert.match(check(base, files("0.9.0", ["a"])).errors[0], /lower than 1\.0\.0/);
  const mascot = new Map([
    ["designs/d/design.yaml", stringify({ id: "d", version: "1.0.0" })],
    ["designs/d/m.svg", "<svg/>"],
  ]);
  const changed = new Map(mascot).set("designs/d/m.svg", "<svg></svg>");
  assert.match(check(mascot, changed).errors[0], /design d: changed/);
});

test("card ids disappear only through retired, and retired ids stay retired", () => {
  const base = files("1.0.0", ["a", "b"]);
  assert.match(check(base, files("1.1.0", ["a"])).errors[0], /card id\(s\) removed without retired: b/);
  const retired = files("1.1.0", ["a"], { retired: [{ id: "b", replacedBy: "a" }] });
  assert.deepEqual(check(base, retired).errors, []);
  assert.match(check(retired, files("1.2.0", ["a"])).errors[0], /removed without retired: b/);
  assert.match(check(retired, files("1.2.0", ["a", "b"])).errors[0], /retired id\(s\) used again: b/);
});

test("new packs pass, removed packs warn", () => {
  const base = files("1.0.0", ["a"]);
  assert.deepEqual(check(new Map(), base), { errors: [], warnings: [] });
  assert.match(check(base, new Map()).warnings[0], /language es: removed/);
});

test("validate-packs --base compares against a git ref", () => {
  const repo = mkdtempSync(join(tmpdir(), "flla-diff-"));
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { stdio: "pipe" });
  const put = (path, text) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  };
  const run = (...args) =>
    spawnSync(
      process.execPath,
      ["scripts/build/validate-packs.mjs", "--root", join(repo, "packs"), ...args],
      {
        cwd: new URL("../../", import.meta.url),
        encoding: "utf8",
      },
    );
  try {
    git("init", "-q", "-b", "main");
    put("packs/ui/en.yaml", stringify({ id: "en", version: "1.0.0", strings: { a: "A" } }));
    git("add", ".");
    git("-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-m", "base");
    put("packs/ui/en.yaml", stringify({ id: "en", version: "1.0.0", strings: { a: "B" } }));
    // Schema errors of the fixture do not matter here: only the diff message is checked
    const r = run("--base", "main");
    assert.match(r.stderr, /ui en: changed, but version is still 1\.0\.0 – raise it.*\(against main\)/);
    assert.match(run("--base", "no-such-ref").stderr, /unknown git ref no-such-ref/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
