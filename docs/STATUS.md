# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-12-app-shell](../tmp/agents/sessions/2026-12-15-12-app-shell/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15).
- App-Shell steht: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs), `ui/` (el, Router, Theme, Pack-Loader mit SHA-256, Views).
- Build kompiliert `ui/*` + `designs/*` → `_site/packs/<kind>/<id>-<sha8>.json` + `packs/index.json`; Dev-Server live.
- Packs: `ui/en` 1.1.0 (Referenz), `ui/de` 1.1.0, `designs/default`. Noch kein Sprach-Pack (Q4).
- Einstellungen nur im Speicher (Storage-Interface fehlt). Kein `sw.js` → noch nicht offline/installierbar.
- PR #1 `feat/phase1-skeleton` → `main` offen. 65 Tests.

## Nächste Aufgaben
1. `sw.js`: Precache (Marker-Zeilen D22), versionierte Caches, `updateViaCache: 'none'`, Update-Toast, Trusted-Types-Policy `flla-sw` (§6, §12)
2. Manifest + PNG-Icons aus `logo.svg` (`scripts/build/icons.mjs`), `npm run shot`
3. Storage-Interface `storage/idb.js` + `memory.js`; Einstellungen (Theme, Sprache) dorthin
4. Compiler: Sprach-/Addon-Packs mit Kategorien, Design-Assets (Maskottchen, Font)
5. Release-Ablauf: SBOM an den GitHub-Release (§17)
6. Trivy in CI (Abhängigkeiten, Secrets, Workflows bzw. SBOM); SHA-gepinnt, `permissions` minimal, kein Upload an Dritte
7. validate-packs gegen Basis-Branch (entfernte Ids nur mit `retired`, geänderter Pack hebt `version`) und UI-Abdeckung je Locale (Warnung)
8. Kleines `languages/es` – erst wenn Q4 entschieden ist

## Wartet auf den Maintainer
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- PR #1 prüfen und mergen; Q1, Q3–Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics (ERGEBNIS Session 01)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Packs mit `minApp` > App-Version fallen aus der Sprachwahl – bei Tests die Version beachten (`compileAll({ version })`).
- Sichtprüfung: Dev-Server `--root _site --port 8765 &`, headless Chrome mit `--window-size=520,…` (macOS-Mindestbreite), danach `pkill -f`.
