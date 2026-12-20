# Session 2026-12-20-11-e2e-browser – E2E Browser + RTL-Smoke

**Auftrag:** Phase 5 starten: E2E-Smoke für Chromium, Firefox und WebKit sowie einen RTL-Smoke ergänzen, ohne die bestehende Chrome-CI zu brechen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nr. 1 wartet auf Maintainer: Ton der Humor-Sprüche; Nr. 3 wartet auf Maintainer: „später“).

## Umfang
- Drin: Prüfen, welche Browser-Treiber verfügbar sind (Chrome per CDP bleibt Basis); Ist-Stand der `lib/cdp.mjs`-Abhängigkeiten; RTL-Smoke (`dir=rtl` über Sprach-Pack mit RTL-Locale oder Emulation) als Skript unter `scripts/agent/` mit Zeile in `scripts/INDEX.md`.
- Nicht drin: Firefox/WebKit-CI-Job, falls neue Dev-Abhängigkeit nötig (Begründung im PR, vorher Rückfrage); Verbzeiten es futuro / en going-to (nur bei Bedarf).

## Plan
1. Bestehende Scripts prüfen (`lib/browser.mjs`, `lib/cdp.mjs`, `e2e-swipe.mjs` hat RTL-Fall als Vorlage).
2. Entscheidung: Firefox/WebKit ohne neue Abhängigkeit machbar? Sonst Befund in ERGEBNIS, Rückfrage an Maintainer.
3. RTL-Smoke ergänzen oder als Option in `e2e-smoke.mjs` (`--rtl`), INDEX-Zeile.
4. `npm run check`, dann Skill `session-end`.
