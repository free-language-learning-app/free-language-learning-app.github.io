// new-pack scaffolds (scripts/build/new-pack.mjs) on a temporary copy of packs/: every kind passes
// validate-packs right away, and the script refuses to overwrite or to build an impossible addon.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const cwd = new URL("../../", import.meta.url);
const node = (script, ...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });

test("new-pack scaffolds valid packs of every kind and never overwrites", () => {
  const dir = mkdtempSync(join(tmpdir(), "flla-new-pack-"));
  const root = join(dir, "packs");
  const make = (...args) => node("scripts/build/new-pack.mjs", ...args, "--root", root);
  try {
    cpSync(new URL("../../packs", import.meta.url), root, { recursive: true });
    for (const args of [
      ["language", "it", "--author", "octocat"],
      ["addon", "es-travel-extra"],
      ["design", "sea"],
      ["ui", "fr"],
    ]) {
      const run = make(...args);
      assert.equal(run.status, 0, run.stderr);
    }
    assert.ok(existsSync(join(root, "languages/it/categories/greetings.yaml")));
    assert.ok(existsSync(join(root, "addons/es-travel-extra/categories/travel-extra.yaml")));
    assert.match(readFileSync(join(root, "languages/it/pack.yaml"), "utf8"), /authors: \[octocat\]/);
    assert.match(readFileSync(join(root, "ui/fr.yaml"), "utf8"), /^ {2}# nav\.learn: Learn$/m);

    const check = node("scripts/build/validate-packs.mjs", "--root", root);
    assert.equal(check.status, 0, check.stderr);
    // The markers are valid data but must show: one warning per TODO, with file and path
    assert.match(
      check.stdout,
      /⚠ .*languages\/it\/categories\/greetings\.yaml: cards\[0\]\.term: TODO left from new-pack/,
    );
    assert.match(check.stdout, /⚠ .*addons\/es-travel-extra\/addon\.yaml: .*TODO left from new-pack/);

    assert.match(make("language", "it").stderr, /exists already/);
    assert.match(make("addon", "es-greetings").stderr, /already has a category greetings/);
    assert.match(make("addon", "xx-foo").stderr, /no language pack xx/);
    assert.match(make("language", "Italian").stderr, /BCP 47/);
    assert.match(make("poster", "x").stderr, /usage/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
