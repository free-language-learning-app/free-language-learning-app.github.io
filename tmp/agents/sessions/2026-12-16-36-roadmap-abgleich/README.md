# Session 2026-12-16-36-roadmap-abgleich – ROADMAP mit dem Ist-Stand abgleichen

**Auftrag:** `docs/ROADMAP.md` gegen den tatsächlichen Repo-Stand prüfen: Erledigtes abhaken, veraltete Punkte korrigieren, offene Punkte belegen.
**Quelle:** Nutzerauftrag (Skill session-start, expliziter Auftrag, kein STATUS-Punkt)

## Umfang
- Drin: Checkboxen und Phasen-Status in `docs/ROADMAP.md`, Abgleich über Git-Log, `docs/ARCHITECTURE.md` §18 (D-Nummern) und die Dateien in `src/`, `packs/`, `scripts/`.
- Nicht drin: neue Features, Code- oder Pack-Änderungen, Release, Push.

## Plan
1. ROADMAP per `md-outline.mjs` gliedern, offene Punkte listen.
2. Jeden offenen Punkt gegen Code, Tests und Git prüfen (Grep, gezielte Zeilen).
3. Erledigtes abhaken, Rest mit Beleg oder Grund markieren; Änderungen nur in `docs/ROADMAP.md`.
4. `npm run check` (Docs-only, Validate reicht), dann Skill `session-end`.
