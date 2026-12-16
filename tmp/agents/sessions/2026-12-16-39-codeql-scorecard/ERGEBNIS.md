# Ergebnis – Session 2026-12-16-39 – CodeQL und Scorecard Workflows

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün; `test/scripts/workflows.test.mjs` 5/5 (prüft alle Workflows)

## Kurzfassung
Zwei neue Workflows: CodeQL (JavaScript + Workflow-Dateien, PRs/main/wöchentlich) und OpenSSF Scorecard (main/wöchentlich/Branch-Protection-Änderung). Beide SHA-gepinnt, oben nur Leserechte, `security-events: write` nur im Job; Ergebnisse gehen als SARIF in den Security-Tab.

## Geändert
- `.github/workflows/codeql.yml` – Matrix `javascript-typescript` + `actions`, `build-mode: none`, `security-extended`
- `.github/workflows/scorecard.yml` – `ossf/scorecard-action` v2.6.0, `publish_results: false`, SARIF-Upload via `codeql-action/upload-sarif`
- `docs/ARCHITECTURE.md` §18 – D59
- `docs/ROADMAP.md`, `docs/STATUS.md`

## Entscheidungen
- Scorecard ohne Veröffentlichung an die öffentliche Scorecard-API – kein Fremddienst (wie `security.yml`); Badge bräuchte `publish_results: true` + `id-token: write` → ARCHITECTURE §18 D59
- CodeQL analysiert auch `actions` (Workflow-Injection, Rechte) – kostet nichts, passt zu §12
- Pins: `github/codeql-action` v4.39.7 `536ab0cf…`, `ossf/scorecard-action` v2.6.0 `23f22cd4…` (per `gh api repos/<r>/commits/<tag>`)

## Offen
- Erst nach dem Push sichtbar, ob beide Läufe grün sind (lokal nicht ausführbar)
- Repo-Einstellung: CodeQL „Default setup“ muss aus sein, sonst lehnt GitHub das Advanced Setup ab (Maintainer)

## Nächster Schritt
Nach dem Merge die ersten Läufe von CodeQL und Scorecard im Actions-Tab prüfen; Funde im Security-Tab sichten.

## Hinweise für die nächste Session
- Neueste codeql-action-Version: `gh api 'repos/github/codeql-action/tags?per_page=30' --jq '.[].name'` (Release-„latest“ ist ein `codeql-bundle-*`, nicht der Action-Tag)
- Scorecard verlangt: keine Schreibrechte und kein `env` auf oberster Ebene, nur erlaubte Steps im Job – dort nichts dazubauen
- Dependabot (github-actions) hebt die Pins künftig selbst
