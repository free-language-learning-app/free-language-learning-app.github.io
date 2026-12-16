# Session 2026-12-16-39-codeql-scorecard – CodeQL und Scorecard Workflows

**Auftrag:** `.github/workflows/codeql.yml` und `scorecard.yml` anlegen, SHA-gepinnt, least privilege (ROADMAP Phase 3).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3

## Umfang
- Drin: beide Workflows; Actions per SHA gepinnt; `permissions` minimal; Regeln aus `lib/workflows.mjs` (`checkWorkflow`) einhalten; `persist-credentials: false`.
- Nicht drin: Branch-Protection-Änderung oder Pflicht-Status für CodeQL (Repo-Einstellung, Maintainer); Scorecard-Badge im README (später).

## Plan
1. Bestehende `ci.yml` / `security.yml` nur gezielt prüfen (SHA-Pins, Format), keine Volltexte lesen.
2. `codeql.yml` (Sprache javascript-typescript, Trigger push/PR/Zeitplan) und `scorecard.yml` (Trigger push auf main + Zeitplan, `id-token`/`security-events` nur dort, wo nötig) anlegen.
3. `node --test` (Workflow-Test) und `npm run check`, dann Skill `session-end`.
