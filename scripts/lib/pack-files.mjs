// Pack files from disk or from a git ref as Map "<path below root>" → Buffer, the input of lib/pack-diff.mjs
// snapshot(). Used by build/validate-packs.mjs and build/pack-report.mjs.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// All files below dir; a missing dir is empty.
// Dirent types instead of exists/stat checks before reading (CodeQL js/file-system-race)
export function readTree(dir, prefix = "", into = new Map()) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return into;
    throw error;
  }
  for (const entry of entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) readTree(path, `${prefix}${entry.name}/`, into);
    else into.set(`${prefix}${entry.name}`, readFileSync(path));
  }
  return into;
}

// The same files at a git ref; root must lie inside the repository. Throws on an unknown ref.
export function readRef(root, ref) {
  const git = (...args) =>
    execFileSync("git", ["-C", root, ...args], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
  try {
    git("rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
  } catch {
    throw new Error(`--base: unknown git ref ${ref}`);
  }
  // Run inside root, ls-tree prints paths relative to it and "<ref>:./<path>" resolves them the same way
  const files = new Map();
  const names = git("ls-tree", "-r", "-z", "--name-only", ref, "--", ".").toString().split("\0");
  for (const name of names.filter(Boolean)) files.set(name, git("show", `${ref}:./${name}`));
  return files;
}
