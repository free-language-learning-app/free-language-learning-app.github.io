# Session 2026-12-16-06-trivy-ci – Trivy in CI

**Auftrag:** Trivy-Scan in CI (Abhängigkeiten, Secrets), SHA/Checksum-gepinnt, minimale `permissions`, kein Upload an Dritte.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `.github/workflows/security.yml`, Doku (ARCHITECTURE §16/§18, SECURITY, ROADMAP)
- Nicht drin: CodeQL, Scorecard, Workflow-Linting (Trivy kann keine GitHub-Actions-Workflows prüfen)

## Plan
1. Workflow mit checksum-gepinntem Trivy-Tarball
2. `npm run check`, dann Skill `session-end`
