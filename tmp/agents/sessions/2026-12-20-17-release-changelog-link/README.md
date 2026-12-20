# Session 2026-12-20-17-release-changelog-link – Changelog-Linkzeilen bei Release prüfen

**Auftrag:** `release-push.mjs` (bzw. `build/release-notes.mjs`) soll vor dem Push klar abbrechen, wenn in `CHANGELOG.md` die Link-Zeile `[x.y.z]:` fehlt oder `[Unreleased]:` nicht ab `vx.y.z` vergleicht. Ziel: der Fehler wird vor dem Tag gemeldet, nicht erst nach dem Deploy.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Prüfung in `lib/changelog.mjs` (Link-Zeilen), Aufruf in `release-push.mjs` vor dem Push, Test in `test/`, ggf. Eintrag in `scripts/INDEX.md`.
- Nicht drin: Änderungen am Release-Workflow `pages.yml`, Tags, Deploy.

## Plan
1. Bestehende Prüfung in `release-push.mjs` und `lib/changelog.mjs` lesen (nur die Stellen).
2. Link-Zeilen-Check ergänzen, Fehlermeldung auf Deutsch oder Englisch wie der Script-Stil.
3. Test mit fehlender und vorhandener Zeile, `--dry-run` gegen den aktuellen Stand.
4. `npm run check`, dann Skill `session-end`.
