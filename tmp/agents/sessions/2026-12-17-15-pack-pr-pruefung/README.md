# Session 2026-12-17-15-pack-pr-pruefung – Pack-PR-Prüfung als GitHub Action

**Auftrag:** Eine GitHub Action für Pack-PRs (Roadmap Phase 3): Schema, Ids/`retired`, Version, Lizenz/Quellen, keine Remote-URLs, Budget, Abdeckung; Zusammenfassung im Job/PR. Dazu nur ein Hinweis auf Überschneidung (gleiche Zielsprache → Anteil gleicher Wörter/Themen → lieber PR ins bestehende Pack, Addon oder eigenes Pack).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nr. 1 wartet auf Zustimmung des Maintainers, übersprungen)

## Umfang
- Drin: Workflow-Datei (SHA-gepinnte Actions, least privilege, kein `pull_request_target` mit PR-Checkout), Prüfung über vorhandene Skripte (`lib/packs.mjs`, `lib/pack-diff.mjs`, `build/check-size.mjs`, `validate-packs`), PR-Zusammenfassung, Überschneidungs-Hinweis (nur Hinweis).
- Nicht drin: Änderungen an Packs selbst, Release/Deploy, neue Abhängigkeiten.

## Plan
1. `scripts/INDEX.md` und `lib/pack-diff.mjs`/`lib/packs.mjs` auf Wiederverwendung prüfen (keine Zwillings-Skripte).
2. Workflow `.github/workflows/` anlegen, Prüfschritte an vorhandene Checks koppeln, Zusammenfassung im Job-Summary.
3. Tests und Doku (ARCHITECTURE-Zeile, `scripts/INDEX.md`), dann `npm run check` und Skill `session-end`.
