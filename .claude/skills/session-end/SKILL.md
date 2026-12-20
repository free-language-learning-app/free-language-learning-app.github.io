---
name: session-end
description: Close a work session on the Free Language Learning App so a fresh session can continue cheaply. Writes ERGEBNIS.md, appends to tmp/agents/sessions/INDEX.md via script, replaces docs/STATUS.md, ticks docs/ROADMAP.md, registers new scripts and proposes a commit. Use whenever a task is finished, before committing, or when the user says "fertig", "abschließen", "Session beenden", "wrap up".
---

# Session end

**Model (Antigravity):** Routine closeout → delegate via `invoke_subagent` (`TypeName: "self"`,
`Model: "Gemini Helium (Medium)"`) with a short summary of changes, checks, and open items. Keep in
the main agent (`Gemini Neon (Medium)`) only if `ARCHITECTURE.md`/`CHANGELOG.md` entries or complex
check fixes are needed.

All session docs in German. Edit them in place; never rewrite older sessions.

1. **Check:** `npm run check` (from phase 1; before that `node --test`). Note the result line. If it
   fails, fix it or write it down as open.
2. **Scripts:** did this session write a reusable script or a command sequence you'd need again?
   → It goes under `scripts/` with a row in `scripts/INDEX.md` (rules: `scripts/README.md`).
3. **ERGEBNIS.md** in the session folder, following `scripts/agent/templates/session-ergebnis.md`,
   ≤ 60 lines. "Hinweise für die nächste Session" is the most important part: traps, scripts/commands,
   what not to do again.
4. **INDEX.md:** `node scripts/agent/session-close.mjs --topic "<≤ 8 Wörter>" --result "<≤ 10 Wörter>" [--status partial|aborted]`
   (checks ERGEBNIS.md, appends the row; safe to run twice).
5. **STATUS.md:** replace it, keeping the same headings, ≤ 40 lines and ≤ 4 KB (short bullets, no
   long paragraphs; completed details belong in `ARCHITECTURE.md`/`ROADMAP.md`): date, last session
   (link), phase, "Wo wir stehen" (≤ 6 bullets), "Nächste Aufgaben" (ordered, concrete, each
   startable on its own), "Wartet auf den Maintainer", "Hinweise".
6. **ROADMAP.md:** tick finished items `[x]`; add newly found items to their phase.
7. **Public docs:** only if behavior or structure changed: README/CONTRIBUTING/ARCHITECTURE (new
   decision → a line in §18). User-visible change → `CHANGELOG.md` "Unreleased" (once it exists).
8. **Commit:** propose a message (conventional commit, English) and the files. Commit only if the user
   says so; never push without asking. The version step comes from the post-commit hook (D25, D36):
   check its line "version: a → b" after the commit; no line → `node scripts/agent/install-hooks.mjs`.
9. **Report** in German, ≤ 8 lines: done, checks, open, next. Suggest `/clear` before the next task.
