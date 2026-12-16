import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stripComments } from "../../scripts/lib/build.mjs";
import { repoRoot } from "../../scripts/lib/cli.mjs";
import { hasHeader, needsHeader, withHeader } from "../../scripts/lib/license-header.mjs";

test("withHeader adds the header once, in the comment style of the file", () => {
  const js = withHeader("export const a = 1;\n", "src/a.js");
  assert.match(js, /^\/\/ SPDX-License-Identifier: Apache-2\.0\n\/\/ Copyright /);
  assert.equal(withHeader(js, "src/a.js"), js);
  const css = withHeader(":root {}\n", "src/a.css");
  assert.match(css, /^\/\* SPDX-License-Identifier: Apache-2\.0 \*\/\n\/\* Copyright .* \*\/\n:root/);
  assert.equal(needsHeader("src/icons/logo.svg"), false);
});

test("the build strips the header (D51, D55)", () => {
  assert.equal(stripComments(withHeader("x();\n", "a.js"), "a.js"), "\n\nx();\n");
  assert.equal(stripComments(withHeader("a{}\n", "a.css"), "a.css"), "\n\na{}\n");
});

test("every JS and CSS file under src/ has the license header (D55)", () => {
  const missing = readdirSync(join(repoRoot, "src"), { recursive: true })
    .filter(needsHeader)
    .filter((p) => !hasHeader(readFileSync(join(repoRoot, "src", p), "utf8"), p));
  assert.deepEqual(missing, [], "run: node scripts/agent/license-header.mjs --fix");
});
