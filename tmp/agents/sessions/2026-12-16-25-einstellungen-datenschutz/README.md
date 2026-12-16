# Session 2026-12-16-25-einstellungen-datenschutz – Einstellungen, Über, Datenschutz

**Auftrag:** Phase-3-Seiten Einstellungen/Über/Datenschutz anlegen, `PRIVACY.md` schreiben, Spenden-Link einbauen (ohne Tracker, ohne Drittanfragen).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (kein Warten auf den Maintainer)

## Umfang
- Drin: Route/Ansicht Datenschutz + Über (Texte per `t()`, Keys in `packs/ui/en.yaml` + `de.yaml`), `PRIVACY.md` (Englisch, öffentliches Doc), Spenden-Link als statischer Link ohne Tracking.
- Nicht drin: Pack-Update-Toast/Badge (STATUS Nr. 2), Wortlisten (Nr. 3, wartet auf Niveau-Entscheidung).

## Plan
1. Ist-Stand prüfen: `#/more` / Settings-Views in `src/ui/views/`, bestehende Keys (grep `settings.`/`about.`).
2. Ansichten + Texte, CSS nur mit Tokens; CSP unverändert.
3. Tests (`node --test`), `npm run check`, dann Skill `session-end`.
