# Session 2026-12-15-06-biome-lint – Biome als Linter

**Auftrag:** Biome (Lint + Format) als erste Dev-Abhängigkeit, mit Verbot von `innerHTML` & Co.; `lint` in `npm run check`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `@biomejs/biome` (exakt gepinnt), `biome.json`, npm-Scripts `lint`/`format`, Regeln gegen DOM-Sinks und `eval`, bestehende Scripts lint-sauber.
- Nicht drin: CI-Workflow (Aufgabe 2), Pages-Workflow (Aufgabe 3).

## Plan
1. Biome installieren (`--save-exact`), Version prüfen
2. `biome.json`: Formatter passend zum bestehenden Stil, Lint-Regeln + verbotene Sinks
3. `npm run lint` grün machen, `check` erweitern, SBOM zeigt Dev-Paket
4. `npm run check`, dann Skill `session-end`
