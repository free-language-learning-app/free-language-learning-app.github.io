# Session 2026-12-20-35-skills-modellwahl – Skills auf Neon Medium / Helium aufteilen

**Auftrag:** Skills und `AGENTS.md` nach Option 2 anpassen: Haupt-Agent nutzt `Gemini Neon (Medium)` für wichtige Aufgaben; Routine-Skills und einfache Recherchen delegieren per `invoke_subagent` an `Gemini Helium (Medium)`.
**Quelle:** Nutzerauftrag

## Umfang

- Drin: Modell-Hinweise in allen 6 Skills unter `.claude/skills/*/SKILL.md` und in `AGENTS.md`
- Nicht drin: Änderungen an App-Code, Packs oder Claude-Code-Subagent `session-prep`

## Plan

1. Alle 6 Skills und `AGENTS.md` mit klaren Antigravity-Modellregeln ergänzen
2. `npm run check` ausführen
3. Skill `session-end` ausführen
