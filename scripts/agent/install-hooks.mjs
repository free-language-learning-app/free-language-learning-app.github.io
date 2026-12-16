#!/usr/bin/env node
// install-hooks – points git at the versioned hooks in .githooks/ (core.hooksPath), so every clone gets
// the post-commit version bump (D36). Runs as npm `prepare` on `npm install`; quiet and harmless
// outside a git checkout (tarball, CI with --ignore-scripts never runs it).
//
// Usage:   node scripts/agent/install-hooks.mjs
// Used by: package.json "prepare"
import { execFileSync } from "node:child_process";
import { helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
try {
  execFileSync("git", ["rev-parse", "--is-inside-work-tree"], { cwd: repoRoot, stdio: "ignore" });
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { cwd: repoRoot });
  console.log("git hooks: .githooks (post-commit version bump)");
} catch {
  // not a git checkout: nothing to do
}
