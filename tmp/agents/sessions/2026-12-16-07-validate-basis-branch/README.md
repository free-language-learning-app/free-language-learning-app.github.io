# Session 2026-12-16-07-validate-basis-branch – validate-packs gegen Basis-Branch

**Auftrag:** validate-packs prüft auf PRs gegen den Basis-Branch (entfernte Card-Ids nur mit `retired`, geänderter Pack hebt `version`) und warnt bei UI-Locales unter 100 %.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `lib/pack-diff.mjs`, `--base` in validate-packs, CI-Schritt auf PRs, UI-Abdeckungs-Warnung, Tests
- Nicht drin: gzip-Budgets kompilierter Packs, `new-pack.mjs`

## Plan
1. Reines Modul (Snapshot + Vergleich), dann CLI-Option mit git-Lesen
2. CI-Schritt nur für `pull_request`
3. `npm run check`, dann Skill `session-end`
