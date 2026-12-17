# Ergebnis – Session 2026-12-17-24-release-v0-61-0 – Release v0.61.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Build, SBOM, alle Budgets §15)

## Kurzfassung
App-Release v0.61.0 mit Multiple Choice (D76) und Lückentext (D77) im Tab „Üben“. Tag gepusht, Pages-Deploy live, GitHub-Release mit SBOM.

## Geändert
- `CHANGELOG.md` – „Unreleased“ → `## [0.61.0] – 2026-12-17`, neues leeres „Unreleased“
- Commit `chore(release): v0.61.0`, Tag `v0.61.0` (via `release-push.mjs`)

## Entscheidungen
- Version wie vorhanden getaggt (0.61.0, vom Hook gehoben), kein Extra-Bump.
- README/README.de.md unverändert seit v0.59.0 → kein Sync nötig. ROADMAP-Zeile „Exercises“ bleibt offen (Hören, Verbformen fehlen).

## Offen
- Handprüfung: About zeigt 0.61.0, installierte Instanz zeigt Update-Toast.

## Nächster Schritt
Handprüfung v0.61.0, dann nächste Übungsart (Hören) laut STATUS.

## Hinweise für die nächste Session
- `release-push.mjs` meldete „ok: 0.61.0 is live“ (Run 50079386132); `gh release view v0.61.0` listet `sbom.cdx.json` (~1 min nach Deploy).
