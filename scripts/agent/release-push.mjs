#!/usr/bin/env node
// release-push – push a release so it really deploys: main, then the tag v<package.json version>
// as its own push (a plain `git push` sends no tags, and Pages deploys only on a pushed `v*` tag, D20).
// Before pushing it checks the CHANGELOG link lines ([x.y.z]: and [Unreleased]:).
// Then checks that the tag is on origin, waits for the pages.yml run and for the live app.config.json
// to show the version. Exit 1 on any gap, so a half-done release cannot pass as done.
// Run it only after the maintainer agreed to the push.
//
// --tag vX.Y.Z pushes an older tag that never reached origin (it must be on main); the live check
// then expects that version.
//
// Usage:   node scripts/agent/release-push.mjs [--tag vX.Y.Z] [--no-watch] [--dry-run] [--timeout <minutes>]
// Example: node scripts/agent/release-push.mjs
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { changelogLinkProblems } from "../lib/changelog.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    "no-watch": { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    tag: { type: "string" },
    timeout: { type: "string", default: "15" },
  },
});

const LIVE = "https://free-language-learning-app.github.io/app.config.json";
const run = (cmd, args, { quiet = false, timeout = 60_000 } = {}) =>
  execFileSync(cmd, args, {
    cwd: repoRoot,
    encoding: "utf8",
    timeout,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    stdio: ["ignore", "pipe", quiet ? "ignore" : "inherit"],
  }).trim();
const git = (...args) => run("git", args);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const tag = values.tag ?? `v${JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version}`;
if (!/^v\d+\.\d+\.\d+$/.test(tag)) fail(`not a release tag: ${tag}`);
const version = tag.slice(1);

// Preconditions: a tag that does not sit on the pushed main would deploy something else
if (git("rev-parse", "--abbrev-ref", "HEAD") !== "main") fail("not on main");
if (git("status", "--porcelain", "--untracked-files=no")) fail("working tree has changes – commit first");
let tagCommit;
try {
  tagCommit = run("git", ["rev-list", "-n", "1", tag], { quiet: true });
} catch {
  fail(`tag ${tag} missing – create it first: git tag ${tag}`);
}
if (values.tag) {
  try {
    run("git", ["merge-base", "--is-ancestor", tagCommit, "HEAD"], { quiet: true });
  } catch {
    fail(`tag ${tag} is not on main`);
  }
} else if (tagCommit !== git("rev-parse", "HEAD")) {
  fail(`tag ${tag} is not on HEAD – package.json and tag disagree (older tag? use --tag)`);
}

// The changelog's link lines are forgotten easily and stay wrong once the tag is out
const linkProblems = changelogLinkProblems(readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8"), version, {
  latest: !values.tag,
});
if (linkProblems.length) fail(linkProblems.join("\n"));

if (values["dry-run"]) {
  console.log(
    `would run: git push origin main && git push origin ${tag}, then check origin, pages.yml and ${LIVE}`,
  );
  process.exit(0);
}

if (!values["no-watch"]) {
  try {
    run("gh", ["auth", "status"], { quiet: true, timeout: 15_000 });
  } catch {
    fail("gh CLI is not authenticated – run `gh auth login` (or pass --no-watch)");
  }
}

git("push", "origin", "main");
git("push", "origin", tag);
if (!git("ls-remote", "--tags", "origin", tag))
  fail(`tag ${tag} is not on origin after the push – no deploy`);
console.log(`ok: ${tag} is on origin`);
if (values["no-watch"]) process.exit(0);

// Wait for the deploy run of this tag, then for the live version (Pages CDN lags a little)
const deadline = Date.now() + Number(values.timeout) * 60_000;
let runId;
while (!runId && Date.now() < deadline) {
  const runs = JSON.parse(
    run("gh", ["run", "list", "--workflow", "pages.yml", "--limit", "5", "--json", "databaseId,headBranch"]),
  );
  runId = runs.find((r) => r.headBranch === tag)?.databaseId;
  if (!runId) await sleep(10_000);
}
if (!runId) fail(`no pages.yml run for ${tag} – check: gh run list --workflow pages.yml`);
console.log(`deploy run ${runId} …`);
let conclusion = "";
while (Date.now() < deadline) {
  const state = JSON.parse(
    run("gh", ["run", "view", String(runId), "--json", "status,conclusion"], { quiet: true }),
  );
  if (state.status === "completed") {
    conclusion = state.conclusion ?? "";
    break;
  }
  await sleep(10_000);
}
if (!conclusion) fail(`deploy run ${runId} timed out – gh run view ${runId}`);
if (conclusion !== "success")
  fail(`deploy run ${runId} finished with ${conclusion} – gh run view ${runId} --log-failed`);

let live = "";
while (Date.now() < deadline) {
  try {
    const res = await fetch(`${LIVE}?x=${Date.now()}`, { cache: "no-store" });
    live = (await res.json()).version;
  } catch {
    live = "(not reachable)";
  }
  if (live === version) break;
  await sleep(15_000);
}
if (live !== version) fail(`live site shows ${live}, expected ${version}`);
console.log(`ok: ${version} is live`);
