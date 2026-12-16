// Decision of the post-commit version hook (D25, D36): bump or leave the commit alone.
// Pure: the caller (agent/version-hook.mjs) gathers the git state.
import { bump, bumpKind } from "./semver.mjs";

// state = { message, parents, busy, versionChanged, dirty, current }
//   parents: number of parents of HEAD · busy: rebase/cherry-pick/revert/merge in progress
//   versionChanged: HEAD already changes the version · dirty: package.json/-lock have uncommitted changes
// → { skip: "<reason>" } or { kind, next }
export function bumpDecision({ message, parents, busy, versionChanged, dirty, current }) {
  if (busy) return { skip: "rebase, merge, cherry-pick or revert in progress" };
  if (parents !== 1) return { skip: parents > 1 ? "merge commit" : "first commit" };
  if (versionChanged) return { skip: "the commit already changes the version" };
  let kind;
  try {
    kind = bumpKind(message, current);
  } catch (error) {
    return { skip: error.message };
  }
  if (kind === null) return { skip: "release commit" };
  // amending would sweep unrelated edits of these files into the commit
  if (dirty) return { skip: "package.json or package-lock.json has uncommitted changes – bump by hand" };
  return { kind, next: bump(current, kind) };
}

// Files in the git dir that mean "git is replaying commits": no bump per replayed commit.
export const BUSY_MARKERS = [
  "rebase-merge",
  "rebase-apply",
  "CHERRY_PICK_HEAD",
  "REVERT_HEAD",
  "MERGE_HEAD",
  "sequencer",
];
