// Workflow rules (ARCHITECTURE §12): unit cases for checkWorkflow plus the repo's own workflow files.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { repoRoot } from "../../scripts/lib/cli.mjs";
import { checkWorkflow } from "../../scripts/lib/workflows.mjs";

const SHA = "3d3c42e5aac5ba805825da76410c181273ba90b1";
const good = `permissions:
  contents: read
jobs:
  a:
    steps:
      - uses: actions/checkout@${SHA} # v7
        with:
          persist-credentials: false
      - run: npm ci --ignore-scripts
`;
const messages = (text) => checkWorkflow(text).map((p) => p.message);

test("a hardened workflow passes", () => {
  assert.deepEqual(checkWorkflow(good), []);
});

test("tag refs, pull_request_target, missing permissions and install scripts are reported", () => {
  const bad = `on: [pull_request_target]
jobs:
  a:
    steps:
      - uses: actions/setup-node@v7
      - uses: actions/checkout@${SHA}
      - run: npm install
`;
  const found = messages(bad).join("\n");
  assert.match(found, /not pinned.*setup-node@v7/);
  assert.match(found, /pull_request_target/);
  assert.match(found, /checkout needs persist-credentials/);
  assert.match(found, /without --ignore-scripts/);
  assert.match(found, /top-level permissions/);
});

test("persist-credentials of a later step does not count for checkout", () => {
  const text = good.replace("        with:\n          persist-credentials: false\n", "");
  assert.match(
    messages(`${text}      - uses: x/y@${SHA}\n        with:\n          persist-credentials: false\n`).join(),
    /checkout/,
  );
});

test("write permissions are allowed in a job but not at top level", () => {
  const job = good.replace("jobs:\n  a:\n", "jobs:\n  a:\n    permissions:\n      pages: write\n");
  assert.deepEqual(checkWorkflow(job), []);
  const top = good.replace("  contents: read\n", "  contents: read\n  id-token: write\n");
  assert.deepEqual(messages(top), ["write permission at top level: grant it in the job that needs it"]);
});

test("the repo's workflows follow the rules", async () => {
  const dir = join(repoRoot, ".github", "workflows");
  const files = (await readdir(dir)).filter((f) => /\.ya?ml$/.test(f));
  assert.ok(files.length > 0);
  for (const f of files) {
    assert.deepEqual(checkWorkflow(await readFile(join(dir, f), "utf8")), [], f);
  }
});
