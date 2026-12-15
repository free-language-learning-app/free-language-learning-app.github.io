# Ergebnis – Session 2026-12-15-07-ci-workflow – CI-Workflow und Dependabot

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, 27 Tests, Build + SBOM + Budgets)

## Kurzfassung
CI läuft jetzt bei jedem PR, bei Push auf `main` und manuell: `npm ci --ignore-scripts`, dann `npm run check`
(Node 24). Dependabot hält npm-Pakete und die SHA-gepinnten Actions wöchentlich, gruppiert aktuell.
Die Härtungsregeln aus §12 prüft ein Test gegen alle Dateien in `.github/workflows/`.

## Geändert
- `.github/workflows/ci.yml` – Job `check`; `permissions: contents: read`, `persist-credentials: false`, Timeout 15 min,
  Concurrency bricht nur alte PR-Läufe ab
- `.github/dependabot.yml` – npm + github-actions, weekly, je eine Gruppe, Präfixe `chore(deps)` / `chore(ci)`
- `scripts/lib/workflows.mjs` – `checkWorkflow(text)`, zeilenbasiert (kein YAML-Parser nötig)
- `test/scripts/workflows.test.mjs` – Unit-Fälle + Prüfung der echten Workflows
- `scripts/INDEX.md`, `docs/ROADMAP.md` (2 Punkte abgehakt)

## Entscheidungen
- Pins: `actions/checkout` v7.0.1 (`3d3c42e…`), `actions/setup-node` v7.2.0 (`8fccf15…`), SHAs per `git ls-remote --tags` geholt
- Workflow-Regeln als Test statt eigenem Script: läuft automatisch in `npm run check`, also auch in CI

## Offen
- Kein actionlint lokal; Syntax erst beim ersten Lauf auf GitHub sicher geprüft
- Branch Protection mit Pflicht-Check `check` setzt der Maintainer (Repo-Einstellungen)

## Nächster Schritt
`.github/workflows/pages.yml` (Deploy nur bei Tags `v*`, D20) – muss die Regeln aus `checkWorkflow` erfüllen.

## Hinweise für die nächste Session
- Neue Workflows: jede Action mit 40-stelliger SHA + `# vX.Y.Z`-Kommentar; SHA über
  `git ls-remote --tags https://github.com/<owner>/<repo> | sort -t/ -k3 -V | tail`. Bei annotierten Tags die `^{}`-Zeile nehmen.
- Pages-Deploy braucht `pages: write` + `id-token: write` – nur im Deploy-Job, nicht top-level.
- `checkWorkflow` meldet jedes `npm ci/install` ohne `--ignore-scripts` und jedes `checkout` ohne `persist-credentials: false`.
