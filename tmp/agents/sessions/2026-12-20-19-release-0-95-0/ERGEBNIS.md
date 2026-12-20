# Ergebnis – Session 2026-12-20-19 – Release v0.95.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (vor dem Release-Commit; danach nur CHANGELOG geändert)

## Kurzfassung

v0.95.0 ist live: Französisch 0.2.0 (A2, Zahlen, Wortart-Listen), Thema „Zeit“ in allen Kursen, Fix D91
(Sol-Namen nur im Spanisch-Kurs). GitHub-Release mit `sbom.cdx.json` vorhanden.

## Geändert

- `CHANGELOG.md` – „Unreleased“ → `## [0.95.0] – 2026-12-20`, Links `[0.95.0]` + `[Unreleased]`; MD022/MD032 bei „Known limitations“ (0.1.0) behoben
- Commit `dfe8f60` `chore(release): v0.95.0`, Tag `v0.95.0`, gepusht mit `release-push.mjs` (Run 50609979301, „ok: 0.95.0 is live“)

## Entscheidungen

- Keine – Version kam aus dem Hook (D25), kein extra Bump.

## Offen

- Maintainer: About zeigt 0.95.0, installierte App zeigt Update-Toast (Chrome Android).

## Nächster Schritt

Erste offene Aufgabe aus STATUS (Französisch: passé composé).

## Hinweise für die nächste Session

- `npx markdownlint-cli2 CHANGELOG.md` meldet ohne Projekt-Config MD013 (Zeilenlänge) – im Projekt egal, `npm run check` ist maßgeblich.
- README/ROADMAP waren schon synchron (ROADMAP in Session 18 abgehakt).
