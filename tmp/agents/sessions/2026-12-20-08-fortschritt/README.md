# Session 2026-12-20-08-fortschritt – Fortschrittsansicht

**Auftrag:** Fortschrittsansicht (ROADMAP Phase 3) mit Tagesziel, Serie, Wiederholungskalender, schweren Wörtern und Statistik. Ziel: Seite `#/progress` ist nutzbar, Logik in `core/`, Tests grün.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nr. 1 Humor wartet auf Maintainer, Nr. 3 CI-Nachschau „später“, übersprungen)

## Umfang
- Drin: Auswertung in `core/` (Tagesziel, Serie, Kalender aus `days`, schwere Wörter aus Leitner-Boxen), Anzeige in `ui/`, neue Texte in `packs/ui/en.yaml` + `de.yaml`, E2E-Smoke-Route.
- Nicht drin: Export der Statistik, Diagramme aus externen Bibliotheken (keine Abhängigkeiten).

## Plan
1. Bestehende Daten prüfen: `core/gamification.js`, `core/leitner.js`, `core/learner-store.js` (per Grep, nicht ganz lesen).
2. Reine Auswertungsfunktionen in `core/` + Tests in `test/`.
3. Ansicht `ui/views/progress.js` (Route `#/progress`, Tab gemäß Navigation), Texte per `t()`.
4. `npm run build && node scripts/agent/e2e-smoke.mjs`, dann `npm run check`, dann Skill `session-end`.
