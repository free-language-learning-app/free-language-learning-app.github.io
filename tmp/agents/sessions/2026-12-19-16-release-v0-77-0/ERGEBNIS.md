# Ergebnis – Session 2026-12-19-16 – Release v0.77.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Exit 0, alle Budgets im Rahmen)

## Kurzfassung
App-Release v0.77.0 mit Fix D82 (Install-Knopf verschwindet auf Chrome Android nach der Installation und bleibt im Browser-Tab weg). Tag gepusht, Pages-Deploy live, GitHub-Release mit `sbom.cdx.json`.

## Geändert
- `CHANGELOG.md` – „Unreleased“ → `## [0.77.0] – 2026-12-19`, neue leere „Unreleased“; Link-Referenzen `[Unreleased]` (jetzt v0.77.0…HEAD) + `[0.77.0]` (v0.75.0…v0.77.0) nachgezogen (im session-end-Commit, nicht im Release-Commit)
- `docs/ROADMAP.md` – Zeile Release v0.77.0
- Commit `chore(release): v0.77.0` (246f9b0), Tag `v0.77.0`

## Entscheidungen
- Kein Extra-Bump: getaggt wird die vom Hook gehobene Version 0.77.0 (D25).

## Offen
- Handprüfung: About zeigt 0.77.0, installierte Instanz zeigt Update-Toast.
- Android-Checkliste (Session 15) auf dem Gerät durchgehen.

## Nächster Schritt
Android-Checkliste auswerten (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session
- `release-push.mjs` lief in einem Rutsch durch; GitHub-Release mit SBOM war ~30 s nach „live“ da.
- CHANGELOG-Links unten **vor** dem Release-Commit mitziehen (hier vergessen, nachträglich korrigiert).
- README.md unverändert seit v0.75.0 → kein README.de.md-Sync nötig (`git diff --stat vA..HEAD -- README.md`).
