# Ergebnis – Session 2026-12-20-16-release-0-92-0 – Release v0.92.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (alle Budgets ok, de-Pack 157,2/250 KB gzip)

## Kurzfassung

v0.92.0 ist live: Pages-Deploy (Run 50608337879) und GitHub-Release mit `sbom.cdx.json`. Inhalt: Französisch-Kurs A1 (`fr` 0.1.0).

## Geändert

- `CHANGELOG.md` – Unreleased → `[0.92.0] – 2026-12-20`; Vergleichslinks unten erst nach dem Release-Commit nachgezogen
- `README.md`, `README.de.md` – Französisch in Beta-Hinweis und Kursliste

## Entscheidungen

- Keine.

## Offen

- CHANGELOG-Links unten zum vierten Mal vergessen → sollte ein Skript prüfen (z. B. `release-notes.mjs` oder `release-push.mjs` bricht ab, wenn `[x.y.z]:` fehlt).
- Von Hand: About zeigt 0.92.0, Update-Toast in installierter App (Chrome Android).

## Nächster Schritt

Prüfung der CHANGELOG-Links in `release-push.mjs` einbauen (kleine Aufgabe), dann Französisch ausbauen.

## Hinweise für die nächste Session

- Release lief glatt mit `release-push.mjs`; GitHub-Release ~30 s nach „live“ da (`gh release view v0.92.0`).
- Vor dem Release-Commit: `grep -n "^\[Unreleased\]:" CHANGELOG.md` und neue `[x.y.z]:`-Zeile setzen.
