# Ergebnis – Session 2026-12-20-05-release – Release v0.81.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Budgets ok, Screenshots 73,6/80 KB)

## Kurzfassung
v0.81.0 veröffentlicht: situative Sprüche (D84) und neue Humor-Texte. Tag gepusht, Pages-Deploy live,
GitHub-Release mit `sbom.cdx.json`.

## Geändert
- `CHANGELOG.md` – „Unreleased“ → `## [0.81.0] – 2026-12-20`, neues leeres „Unreleased“
- `README.de.md` – fehlende Zeile „App weiterempfehlen“ (📣) aus README.md nachgezogen

## Entscheidungen
- Keine Versionsänderung: Release taggt die Version aus `package.json` (0.81.0, D25).

## Offen
- Handprüfung: About zeigt 0.81.0, installierte App zeigt den Update-Toast (Maintainer, Chrome Android).

## Nächster Schritt
Humor (D84) mit dem Maintainer abstimmen (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session
- `release-push.mjs` lief in einem Durchgang durch (main + Tag, Deploy-Run, live-Prüfung); GitHub-Release
  mit SBOM war ~1 min nach „live“ da (`gh release view v0.81.0`).
- README.de.md hinkt bei Feature-Zeilen gern hinterher: vor dem Release `grep` der Emoji-Liste in beiden READMEs.
