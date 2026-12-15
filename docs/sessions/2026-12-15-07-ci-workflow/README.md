# Session 2026-12-15-07-ci-workflow – CI-Workflow und Dependabot

**Auftrag:** `.github/workflows/ci.yml` (npm run check bei PR und Push auf main) und `.github/dependabot.yml`
(npm + github-actions, wöchentlich, gruppiert) nach den Regeln aus §12.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: ci.yml, dependabot.yml, Regelprüfung der Workflows als Test (SHA-Pins, permissions, kein pull_request_target).
- Nicht drin: pages.yml (Aufgabe 2), CodeQL, security.yml, Scorecard, CODEOWNERS.

## Plan
1. Actions-SHAs holen (checkout v7.0.1, setup-node v7.2.0)
2. ci.yml + dependabot.yml schreiben, `scripts/lib/workflows.mjs` + Test
3. `npm run check`, dann Skill `session-end`
