# Ergebnis – Session 2026-12-16-36 – ROADMAP-Abgleich

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, Tests, Validate, Build, Budgets)

## Kurzfassung
`docs/ROADMAP.md` gegen den echten Stand (src, packs, .github, package.json) geprüft. Ein Punkt war erledigt, aber nicht abgehakt, zwei Punkte waren nur zum Teil fertig, und die Release-Nummern v0.2.0/v0.3.0 passen nicht mehr zu D25.

## Geändert
- `docs/ROADMAP.md`: Phase 3 `ui/de` + Sprachwahl abgehakt (3 Sprach-Packs, `pickLocale`, Auswahl in Settings).
- `docs/ROADMAP.md`: „E2E + axe; Budgets in CI“ geteilt. Budgets in CI sind erledigt (`check` → build → `check-size`), E2E + axe in CI bleibt offen.
- `docs/ROADMAP.md`: Humor-Punkt präzisiert (Level-Namen + `empty` im default-Design vorhanden, `cheers`/`comfort` fehlen).
- `docs/ROADMAP.md`: „Release v0.2.0/v0.3.0“ → „Release zum Phasenende (Nummer nach D25)“; Phasentitel ohne v0.2/v0.3.

## Entscheidungen
- Release-Punkte ohne feste Nummer, weil jedes `feat` die Minor-Version hebt (D25, aktuell v0.31).

## Offen
- Alle übrigen `[ ]`-Punkte sind per grep bestätigt offen: Spenden-Hinweis (keine Streaks), Sprachausgabe (kein `speechSynthesis`), Grammatik-Schema, `new-pack.mjs`, codeql/scorecard, Issue-/PR-Templates, CODE_OF_CONDUCT, ganze Phasen 4 (außer Design) und 5.

## Nächster Schritt
Eine kleine Aufgabe aus Phase 3 nehmen, z. B. `cheers`/`comfort` im default-Design oder Issue-/PR-Templates + CODE_OF_CONDUCT.

## Hinweise für die nächste Session
- E2E läuft lokal über CDP-Scripts (`scripts/agent/e2e-*.mjs`), nicht mit Playwright und nicht in CI. Für „E2E in CI“ braucht es Chrome im Runner.
- `npm run check` enthält Größenbudgets schon über `build`.
