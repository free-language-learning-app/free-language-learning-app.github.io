# scripts/

Reusable scripts for building, checking and working on the Free Language Learning App. **What exists, and what for, is listed in
[INDEX.md](INDEX.md). Look there before writing a new script or a longer command sequence.** The goal: no
session rebuilds a tool an earlier session already built.

## Folders

| Folder | Content | Dependencies |
|---|---|---|
| `agent/` | helpers for work sessions: context, session log, reading big docs in parts, SVG checks | none (Node built-ins only) |
| `build/` | the build pipeline behind `npm run …`: dev server, build, pack validation, size check (phase 1+) | dev dependencies from `package.json` |
| `lib/` | shared, tested building blocks used by `agent/` and `build/` (Markdown, sessions, SVG, CLI) | none |
| `agent/templates/` | templates for the session log (README.md, ERGEBNIS.md) | – |

## Rules for scripts

- **Node.js ESM, `.mjs`**, runs on macOS, Linux and Windows. No shell scripts: contributors use all three systems.
- **Header comment = documentation.** Every script starts with a `//` block: name – purpose, `Usage:`,
  `Example:`, and `Used by:` (skills/scripts). `--help` prints this block (`helpFrom` in `lib/cli.mjs`).
- **Small output.** Agents read every byte. Print results and problems, no banners or full dumps;
  limit long lists (`… 12 more`). Errors go through `fail()`: one line, exit code 1.
- **Logic goes into `lib/`** as pure functions with tests in `test/scripts/`. The script itself only
  parses arguments (`node:util` `parseArgs`), reads/writes files and prints.
- **Safe by default.** Read-only unless the purpose is to write. Scripts never push, publish or touch
  anything outside the repo; scratch files go to `tmp/` (git-ignored).
- **No dependencies in `agent/` and `lib/`.** `build/` may use the dev dependencies from `package.json`.
- Paths relative to the repo root (`repoRoot` from `lib/cli.mjs`), so scripts work from any directory.

## Adding or changing a script

1. Check [INDEX.md](INDEX.md): does something similar exist? Then extend it (new option) instead of adding a twin.
2. Write the script with the header comment; put the logic into `lib/` with tests.
3. `node --test` (all tests; don't pass a folder) and one real run.
4. **Add or update its row in INDEX.md** in the same change. A script missing from the index doesn't exist for the next session.
5. If a skill should use it, name it in the skill's steps (`node scripts/agent/<name>.mjs …`).
