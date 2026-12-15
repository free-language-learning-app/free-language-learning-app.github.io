---
name: session-start
description: Start or resume work on the Free Language Learning App in a fresh session with minimal reading. Gets STATUS, last sessions and git state in one call, picks the task, opens a session log under tmp/agents/sessions/. Use at the start of every session, when the user gives a new task, or says "weiter", "mach weiter", "continue", "nächste Aufgabe".
---

# Session start

Goal: be productive after reading as little as possible (≤ 3 reads before real work).

1. **Context:** `node scripts/agent/context.mjs` (STATUS.md + last 3 sessions + git state), unless
   already in context. Up front, do **not** read INDEX.md, older ERGEBNIS files, ROADMAP.md or
   ARCHITECTURE.md as a whole.
2. **Task:** the user's task; otherwise the first item under "Nächste Aufgaben". Skip items that need
   the maintainer (decision, repo settings); say so in one line and take the next one.
3. **Background, only if the task needs it:**
   - previous session: `node scripts/agent/md-section.mjs <its ERGEBNIS.md> "Hinweise"` (and "Offen");
   - architecture: `node scripts/agent/md-outline.mjs docs/ARCHITECTURE.md`, then `md-section.mjs … "<§>"`;
   - earlier work on a topic: `grep -i <topic> tmp/agents/sessions/INDEX.md`, then that ERGEBNIS.md;
   - tools: `scripts/INDEX.md`. Reuse a script before writing commands; never build a twin.
4. **Session folder:** `node scripts/agent/session-new.mjs <1–3 German words>`. It creates
   `tmp/agents/sessions/<date>-<NN>-<slug>/` and prints the template. Write `README.md` there (German, ≤ 15 lines).
5. **Too big?** More than about 5 files or several features: do the first part now. The rest goes to
   STATUS as next tasks at session end.
6. Work. Leave README.md as it is afterwards; results go into ERGEBNIS.md (skill `session-end`).
