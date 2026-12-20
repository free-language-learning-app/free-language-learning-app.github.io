# Ergebnis – Session 2026-12-20-21 – Release v0.97.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, Tests, Validate, Build/Budgets)

## Kurzfassung

v0.97.0 ist live (Pages + GitHub-Release mit `sbom.cdx.json`). Enthält fr 0.3.0 (A2–B2, passé composé, imparfait) und de 1.8.0 mit `tr.fr` (Kurs „Deutsch aus Französisch“, A1).

## Geändert

- `CHANGELOG.md` – „Unreleased“ → `[0.97.0] – 2026-12-20`, Vergleichslinks unten
- Commit `chore(release): v0.97.0`, Tag `v0.97.0`, `release-push.mjs`: „ok: 0.97.0 is live“

## Entscheidungen

- Version wie vom Hook gesetzt (0.97.0), kein extra Sprung.

## Offen

- Handprüfung: About zeigt 0.97.0, Update-Toast in installierter App (Maintainer, Chrome Android)

## Nächster Schritt

`tr.fr` im de-Pack für A2 (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session

- Release lief glatt: CHANGELOG-Links vor dem Commit, dann `release-push.mjs`; GitHub-Release erscheint ~1 min nach „is live“ (`gh release view v0.97.0`).
