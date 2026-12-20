---
name: review
description: Code review of the Free Language Learning App for security, privacy, offline/PWA behavior, pack and schema rules, correctness, i18n, accessibility, size budgets, UX tone and CI hygiene. Use when the user asks for a review, "Prüfung", "Code-Review", before larger commits or a release. Argument (optional) – "diff" (default, since the last review), "full" (whole repo) or a path.
---

# Review

**Model (Antigravity):** Important task → run in the main agent (`Gemini Neon (Medium)`). Pure
diff/caller collection may be delegated via `invoke_subagent` (`TypeName: "research"`,
`Model: "Gemini Helium (Medium)"`), but findings and judgment stay on `Gemini Neon (Medium)`.

Report in German, concisely. **Don't change code during the review**; offer fixes at the end and let
the user decide. Work from diffs and grep hits, read only the line ranges you need.

## 1. Scope
- Last reviewed commit: first line of `docs/REVIEW.md` (`last: <hash> <date>`), if the file exists.
- `diff` (default): `git diff --stat <last>..HEAD` + `git status --short`; review changed hunks
  (`git diff <last> -- <file>`) plus callers of changed exports (grep).
- `full`: all of `src/`, `scripts/`, `schemas/`, `.github/`; packs only through `npm run validate`.
- Path: only that path, plus its callers.
- Always run `npm run check` (once it exists) and give the result in one line.

## 2. Checklist
Areas **A** security · **B** privacy · **C** offline, PWA, updates · **D** packs and schemas ·
**E** correctness and tests · **F** i18n and RTL · **G** accessibility · **H** size and performance ·
**I** UX and tone · **J** CI and supply chain · **K** docs. Details: [checklist.md](checklist.md).
With `diff`, read only the sections that match the changed files (always A and B when code changed);
with `full`, read it all.

## 3. Report (German)
1. Scope and check result, one line each.
2. Findings by severity – **Kritisch / Hoch / Mittel / Niedrig / Hinweis** – each with
   `datei:zeile`, what is wrong, why it matters, fix (1–2 lines).
3. One line per area without findings ("A Sicherheit: ok").
4. Ask which findings to fix.

## 4. Afterwards
Replace `docs/REVIEW.md` (short): first line `last: <HEAD hash> <date>`, then open findings as a
checklist. Fixed findings disappear in the next review.
