# Ergebnis – Session 2026-12-15-08-pages-deploy – Pages-Deploy-Workflow

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 28 Tests

## Kurzfassung
`pages.yml` baut bei Tags `v*` und bei manuellem Lauf, führt das volle `npm run check` aus und deployt `_site/`
auf Pages (Wurzel-URL, D19/D20). `checkWorkflow` verbietet jetzt Schreibrechte im Top-Level-`permissions`.

## Geändert
- `.github/workflows/pages.yml` – neu: Job `build` (read-only, Artefakt `_site`), Job `deploy` (`pages`/`id-token: write`, Environment `github-pages`)
- `scripts/lib/workflows.mjs` – neue Regel: kein `x: write` im Top-Level-`permissions`-Block
- `test/scripts/workflows.test.mjs` – Test für die Regel (Job-Ebene erlaubt, Top-Level nicht)
- `scripts/INDEX.md`, `docs/ROADMAP.md` – Zeile ergänzt, Punkt abgehakt

## Entscheidungen
- Build-Job ruft `npm run check` statt nur `build` – ein Tag darf nie ausliefern, was CI ablehnen würde.
- `concurrency: pages`, `cancel-in-progress: false` – ein laufender Deploy wird nie halb abgebrochen.
- Zweites Tor ist die Environment-Regel (nur `v*`) in den Repo-Einstellungen; `workflow_dispatch` von einem Branch scheitert dort.

## Offen
- Nicht live getestet: braucht Repo-Einstellung „Pages über Actions“ + Environment-Regel (Maintainer) und einen Tag.
- SBOM am Release anhängen: gehört in den Release-Ablauf (Skill `release`), noch nicht im Workflow.

## Nächster Schritt
Phase 2: Schemas für v0.1 (STATUS Nr. 1).

## Hinweise für die nächste Session
- Gepinnt: `upload-pages-artifact` v5.0.0 `fc324d35…`, `deploy-pages` v5.0.1 `368f8252…` (keine annotierten Tags).
- Biome-Regel: `forEach`-Callback darf keinen Wert zurückgeben – `for…of` nehmen, wenn `push` als Ausdruck endet.
- Erster echter Deploy: Actions-Log prüfen, ob `page_url` die Wurzel ist (nicht `/free-language-learning-app.github.io/`).
