# Session 2026-12-20-28-token-hygiene – Token-Effizienz für Agenten verbessern

**Auftrag:** `docs/STATUS.md` eindampfen sowie `AGENTS.md` und `session-end` schärfen, damit künftige Sessions weniger Tokens verbrauchen.
**Quelle:** Nutzerauftrag

## Umfang

- Drin: `docs/STATUS.md` von ~22 KB auf < 3 KB kürzen (alle offenen Punkte behalten), `AGENTS.md` (reine Fragen ohne `session-start`/`session-end`, `scripts/INDEX.md` greppen), `.claude/skills/session-end/SKILL.md` (≤ 3 KB-Grenze für `STATUS.md`).
- Nicht drin: Antigravity-Plugins direkt umkonfigurieren (nur Links zum Deaktivieren liefern).

## Plan

1. `docs/STATUS.md`, `AGENTS.md`, `.claude/skills/session-end/SKILL.md` aktualisieren
2. `npm run check`, dann Skill `session-end`
