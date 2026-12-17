# Ergebnis – Session 2026-12-17-21-release-v0-59-0 – Release v0.59.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Exit 0, alle Budgets §15 eingehalten)

## Kurzfassung
App-Release v0.59.0 (Skill `release`, ohne Versionssprung – Version kam aus den Commits, D25).
CHANGELOG „Unreleased“ → `[0.59.0] – 2026-12-17` mit Kurzsatz; Tag gepusht, Pages-Deploy grün,
0.59.0 live, GitHub-Release v0.59.0 mit `sbom.cdx.json`.

## Geändert
- `CHANGELOG.md` – Abschnitt 0.59.0 + neues leeres „Unreleased“ (Commit `chore(release): v0.59.0`, e4133d1)
- `docs/STATUS.md` – Kopfzeile/Release-Stand

## Entscheidungen
- Kein Versionssprung per Argument: alle Features seit 0.43.0 stecken schon in 0.59.0.

## Offen
- Handprüfung: About zeigt 0.59.0, installierte Instanz zeigt Update-Toast (Maintainer).
- Tags `v0.36.1`, `v0.42.0` weiterhin nur lokal (nicht auf origin) – bewusst nicht nachgepusht.

## Nächster Schritt
Erste offene Aufgabe aus `docs/STATUS.md` (¡Vamos!-Export bzw. CI-Nachschau `e2e`-Job nach diesem Push).

## Hinweise für die nächste Session
- README.de.md war synchron (keine README.md-Änderung seit letztem de-Commit: `git diff <commit> HEAD -- README.md`).
- `release-notes.mjs --tag vX` vor dem Commit laufen lassen: zeigt sofort, ob der CHANGELOG-Abschnitt passt.
- Deploy-Lauf dieses Releases: pages.yml Run 50075646053 (success).
