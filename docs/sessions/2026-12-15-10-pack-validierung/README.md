# Session 2026-12-15-10-pack-validierung – Pack-Validierung

**Auftrag:** `npm run validate` prüft alle Packs unter `packs/`: Schema (via `schemas.mjs`) plus semantische Regeln.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: pure Prüfungen in `scripts/lib/packs.mjs` (Karten-Ids, Kategorie-Dateien, Addon-Ids/`extends`,
  Kontrast §5.4, Platzhalter gegen `ui/en`, `/`-Warnung, Mascot via `lib/svg.mjs`, Rohgrößen Design/Font),
  CLI `scripts/build/validate-packs.mjs` (`--root`), `npm run validate`, in `check` eingehängt, Tests
- Nicht drin: Basis-Branch-Diff (retired-Ids, Versionssprung) und gzip-Budgets kompilierter Packs → späterer Build-Schritt

## Plan
1. `lib/packs.mjs` + Tests
2. `validate-packs.mjs` + Integrationstest mit temporärem `packs/`-Baum
3. `npm run check`, dann Skill `session-end`
