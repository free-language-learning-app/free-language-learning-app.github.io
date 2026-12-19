# Ergebnis – Session 2026-12-19-14 – Release v0.75.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Exit 0, alle Budgets im Rahmen)

## Kurzfassung
App-Release v0.75.0 (seit v0.63.1: Hören-Übung, „Anhören“ im Tipp-Test, Präteritum/past simple, Link-Vorschau + SEO, „App empfehlen“, `new-pack`, TODO-Warnung). Tag gepusht, Pages-Deploy live, GitHub-Release mit `sbom.cdx.json`.

## Geändert
- `CHANGELOG.md` – „Unreleased“ → `## [0.75.0] – 2026-12-19`, neue leere „Unreleased“; Link-Referenzen unten korrigiert (`[Unreleased]` verglich noch mit v0.20.0, jetzt v0.75.0; `[0.75.0]` = compare v0.63.1…v0.75.0)
- Commit `chore(release): v0.75.0` (affc6f5), Tag `v0.75.0`

## Entscheidungen
- Kein Extra-Bump: getaggt wird die vom Hook gehobene Version 0.75.0 (D25).

## Offen
- Handprüfung: About zeigt 0.75.0, installierte Instanz zeigt Update-Toast.
- Link-Referenzen für ältere Versionen (0.21 … 0.63.1) fehlen im CHANGELOG weiterhin (nur kosmetisch).

## Nächster Schritt
Android-Checkliste auswerten (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session
- `release-push.mjs` lief in einem Rutsch durch (Push, Tag auf origin, Deploy-Run, live-Check ~ wenige Minuten). GitHub-Release erscheint ~30–60 s nach „live“ (Job `release`); `gh release view vX --json assets`.
- Beim nächsten Release CHANGELOG-Links unten mitziehen (`[Unreleased]` + neue Version).
- README.de.md war schon synchron (gleiche Zeilen- und Überschriftenzahl, gleiche Commits).
