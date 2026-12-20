# Session 2026-12-20-26-sprachpakete-korrekturen – Übersetzungskorrekturen in de/en/es/fr

**Auftrag:** Alle 12 gefundenen Übersetzungsfehler und 13 Verbesserungen aus der Sprachpaket-Prüfung in `de`, `en`, `es` und `fr` beheben und Patch-Versionen anheben.
**Quelle:** Nutzerauftrag (Prüfung der Sprachpakete)

## Umfang

- Drin: Korrekturen in `packs/languages/{de,en,es,fr}/` (Kategorien + Grammatiknotizen), Patch-Bumps, `CHANGELOG.md`.
- Nicht drin: Vollständiges Muttersprachler-Review der übrigen Legacy-Karten.

## Plan

1. Alle 12 Fehler + 13 Verbesserungen in `de`, `fr`, `en`, `es` einarbeiten.
2. Patch-Versionen in den 4 `pack.yaml` anheben + `npm run format`.
3. `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
