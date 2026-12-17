#!/usr/bin/env node
// context – everything a fresh session needs, in ONE call: docs/STATUS.md, the last sessions
// from tmp/agents/sessions/INDEX.md and the git state (branch, changes, last commits).
//
// Usage:   node scripts/agent/context.mjs [--sessions 3]
// Used by: AGENTS.md "Every session", skill session-start
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { sessions: { type: "string", default: "3" } } });

const read = (path) => {
  const full = join(repoRoot, path);
  return existsSync(full) ? readFileSync(full, "utf8").trimEnd() : `(missing: ${path})`;
};
const git = (...args) => {
  try {
    return execFileSync("git", args, {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trimEnd();
  } catch {
    return "(git not available)";
  }
};

console.log(read("docs/STATUS.md"));
console.log("\n--- Letzte Sessions (tmp/agents/sessions/INDEX.md) ---");
const rows = read("tmp/agents/sessions/INDEX.md")
  .split("\n")
  .filter((line) => /^\| \d{4}-/.test(line));
console.log(rows.slice(-Number(values.sessions)).join("\n") || "(keine)");
console.log("\n--- Git ---");
const status = git("status", "--short", "--branch").split("\n");
console.log(status.slice(0, 15).join("\n") + (status.length > 15 ? `\n… ${status.length - 15} more` : ""));
console.log(git("log", "--oneline", "-5"));
// A release tag that never reached origin means no deploy (D20) – it happened twice, so say it loudly
const lastTag = git("tag", "--list", "v*", "--sort=-v:refname").split("\n")[0];
if (/^v\d/.test(lastTag) && !git("ls-remote", "--tags", "origin", lastTag).includes(lastTag)) {
  console.log(
    `⚠ Tag ${lastTag} nur lokal, nicht auf origin → nicht deployt (node scripts/agent/release-push.mjs)`,
  );
}
