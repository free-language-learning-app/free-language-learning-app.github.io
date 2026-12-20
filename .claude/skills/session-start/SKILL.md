---
name: session-start
description: Start or resume work on the Free Language Learning App in a fresh session with minimal reading. Runs as a cheap subagent - gets STATUS, last sessions and git state, picks the task, opens a session log under tmp/agents/sessions/ and returns a short brief. Pass the user's task (or "weiter") as argument. Use at the start of every session, when the user gives a new task, or says "weiter", "mach weiter", "continue", "nächste Aufgabe".
context: fork
agent: session-prep
---

# Session start

**Model (Antigravity):** Routine task → delegate via `invoke_subagent` (`TypeName: "self"`,
`Model: "Gemini Helium (Medium)"`) with the user's task/arguments, wait for the short brief, then
continue the actual work in the main agent (`Gemini Neon (Medium)`).

User's task: $ARGUMENTS (or the user's prompt; empty or "weiter" / "continue" = first open task in STATUS)

1. `node scripts/agent/context.mjs` (STATUS.md + last 3 sessions + git state). Read nothing else up front:
   not INDEX.md, ROADMAP.md, ARCHITECTURE.md or older ERGEBNIS files.
2. **Task:** the user's task; otherwise the first item under "Nächste Aufgaben" that does not wait for the
   maintainer (decision, repo settings). Note each skipped item with its reason in one line.
3. Only if the task continues the previous session:
   `node scripts/agent/md-section.mjs <its ERGEBNIS.md> "Hinweise"`.
4. `node scripts/agent/session-new.mjs <1–3 German words>`; write `README.md` there from the printed
   template (German, ≤ 15 lines; rough plan, the main agent refines it). More than about 5 files or several
   features → the README covers the first part only.
5. **Reply** (German, ≤ 20 lines, nothing else when forked as a subagent): task + source, session folder,
   the STATUS/ERGEBNIS hints that matter for this task, matching scripts (`grep -i <topic> scripts/INDEX.md`),
   skipped tasks + reason. If run directly without a forked subagent (e.g. Antigravity), continue straight
   with the task after creating `README.md`.

The main agent then works; results go into ERGEBNIS.md via skill `session-end`.
