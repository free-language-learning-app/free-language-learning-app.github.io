# Ergebnis – Session 2026-12-20-23 – Release v0.99.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, Tests, Validate, Build/Budgets)

## Kurzfassung

v0.99.0 ist live (Pages + GitHub-Release mit `sbom.cdx.json`). Enthält das Thema „Schimpfwörter“ (`swear-words`) in es/en/de.

## Geändert

- `CHANGELOG.md` – „Unreleased“ → `[0.99.0] – 2026-12-20`, Vergleichslinks unten
- Commit `chore(release): v0.99.0`, Tag `v0.99.0`, `release-push.mjs`: „ok: 0.99.0 is live“

## Entscheidungen

- Version wie vom Hook gesetzt (0.99.0), kein extra Sprung.

## Offen

- Handprüfung: About zeigt 0.99.0, Update-Toast in installierter App (Maintainer, Chrome Android)
- Schimpfwörter: Muttersprachler-Review es/en

## Nächster Schritt

`tr.fr` im de-Pack für A2 (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session

- Release lief glatt wie v0.97.0. BSD-`sed` (macOS) kann kein `\n` im Ersatz – für mehrzeilige CHANGELOG-Edits `perl -0pi` nehmen.
