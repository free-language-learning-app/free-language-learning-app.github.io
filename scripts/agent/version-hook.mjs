#!/usr/bin/env node
// version-hook – the post-commit hook (.githooks/post-commit) that gives every commit its SemVer step
// (D25, D36): reads the message of HEAD, runs bump-version.mjs and amends package.json +
// package-lock.json into the same commit. Skips rebase/merge/cherry-pick/revert, merge commits,
// `chore(release)`, commits that already change the version, and uncommitted edits of those files.
// Never fails the commit: problems are printed and the version stays as it is.
// Enabled per clone by `npm install` (scripts/agent/install-hooks.mjs). Off for one commit:
// FLLA_NO_BUMP=1 git commit …
//
// Usage:   node scripts/agent/version-hook.mjs   (git runs it; by hand only to test)
// Used by: .githooks/post-commit
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { helpFrom, repoRoot } from "../lib/cli.mjs";
import { BUSY_MARKERS, bumpDecision } from "../lib/githooks.mjs";

helpFrom(import.meta.url);
// the amend below runs this hook again; FLLA_NO_BUMP turns it off on purpose
if (process.env.FLLA_VERSION_HOOK || process.env.FLLA_NO_BUMP) process.exit(0);

const git = (...args) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
const versionAt = (rev) => {
  try {
    return JSON.parse(git("show", `${rev}:package.json`)).version;
  } catch {
    return null;
  }
};

try {
  const gitDir = resolve(repoRoot, git("rev-parse", "--git-dir"));
  const parents = git("rev-list", "--parents", "-n", "1", "HEAD").split(" ").length - 1;
  const current = versionAt("HEAD");
  const decision = bumpDecision({
    message: git("log", "-1", "--format=%B"),
    parents,
    busy: BUSY_MARKERS.some((m) => existsSync(join(gitDir, m))),
    versionChanged: parents === 1 && versionAt("HEAD~1") !== current,
    dirty: git("status", "--porcelain", "--", "package.json", "package-lock.json") !== "",
    current,
  });
  if (decision.skip) {
    console.log(`version: unchanged ${current} (${decision.skip})`);
    process.exit(0);
  }
  const node = process.execPath;
  execFileSync(node, [join(repoRoot, "scripts/agent/bump-version.mjs"), "--kind", decision.kind], {
    cwd: repoRoot,
  });
  git("add", "package.json", "package-lock.json");
  execFileSync("git", ["commit", "--amend", "--no-edit", "--no-verify", "--quiet"], {
    cwd: repoRoot,
    env: { ...process.env, FLLA_VERSION_HOOK: "1" },
    stdio: "inherit",
  });
  console.log(
    `version: ${current} → ${decision.next} (${decision.kind}), amended into ${git("rev-parse", "--short", "HEAD")}`,
  );
} catch (error) {
  console.error(`version: hook failed, version unchanged – ${error.message.split("\n")[0]}`);
}
