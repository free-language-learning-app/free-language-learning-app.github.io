# Session 2026-12-15-05-build-skript – Build-Script und Größenprüfung

**Auftrag:** `npm run build` (src/ → `_site/`, deterministisch, `VERSION` + Precache-Liste mit SHA-256 in `sw.js`,
SBOM mit `--root _site`) und `npm run size` (Budgets §15); `check` erweitern.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `scripts/build/build.mjs`, `scripts/build/check-size.mjs`, Logik in `scripts/lib/` mit Tests, INDEX-Zeilen.
- Nicht drin: Pack-Compiler und Registry (Phase 2), Icons (Phase 2), Biome, CI.

## Plan
1. `lib/build.mjs` (Precache-Liste, VERSION, sw.js-Stempel) + `lib/size.mjs` (Budget-Regeln) mit Tests
2. Scripts `build.mjs`, `check-size.mjs`; npm-Scripts `build`, `size`, `check`
3. Zweimal bauen, Bytes vergleichen (Determinismus)
4. `npm run check`, dann Skill `session-end`
