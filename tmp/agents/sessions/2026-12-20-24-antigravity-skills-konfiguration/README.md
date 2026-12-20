# Session 2026-12-20-24-antigravity-skills-konfiguration – Antigravity-Skill-Konfiguration

**Auftrag:** Repo-Konfiguration (`AGENTS.md`, `.claude/skills/`) so anpassen, dass Antigravity die gleichen Skills ohne Duplikation nutzen kann.
**Quelle:** Nutzerauftrag

## Umfang

- Drin: `.agents/skills.json` auf `.claude/skills` zeigen lassen, `AGENTS.md`, `session-start/SKILL.md` und `docs/ARCHITECTURE.md` anpassen.
- Nicht drin: Neue Skills anlegen oder Claude-Code-Subagent-Setup umbauen.

## Plan

1. `.agents/skills.json` anlegen (`entries: [{ path: ".claude/skills" }]`).
2. `AGENTS.md`, `.claude/skills/session-start/SKILL.md` und `docs/ARCHITECTURE.md` aktualisieren.
3. `npm run check`, dann Skill `session-end`.
