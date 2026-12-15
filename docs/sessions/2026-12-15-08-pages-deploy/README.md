# Session 2026-12-15-08-pages-deploy – Pages-Deploy-Workflow

**Auftrag:** `.github/workflows/pages.yml`: baut und deployt nur bei Tags `v*` (D20) plus manuellem Lauf, Pages-URL = Wurzel (D19).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Workflow mit Build-Job (read-only) und Deploy-Job (`pages`/`id-token: write` nur dort), Test-Regel.
- Nicht drin: Repo-Einstellungen (Environment `github-pages` nur `v*`) – Maintainer; SBOM am Release anhängen (Release-Skill).

## Plan
1. SHAs für upload-pages-artifact / deploy-pages holen
2. `pages.yml` schreiben; `checkWorkflow` prüft ihn automatisch
3. `npm run check`, dann Skill `session-end`
