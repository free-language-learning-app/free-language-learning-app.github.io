# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-01-service-worker](../tmp/agents/sessions/2026-12-16-01-service-worker/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15).
- App-Shell steht: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs), `ui/` (el, Router, Theme, Pack-Loader, Views).
- Offline: `sw.js` precacht die Shell (SHA-256), Packs in `flla-packs` (D27); Update-Toast + About „Nach Updates suchen“.
- E2E: `node scripts/agent/e2e-sw.mjs` (Chrome/CDP, mit und ohne Trusted Types). Branch `feat/service-worker`, 76 Tests.
- Packs: `ui/en` + `ui/de` 1.2.0, `designs/default`. Noch kein Sprach-Pack (Q4). Kein Manifest → nicht installierbar.
- Einstellungen nur im Speicher (Storage-Interface fehlt).

## Nächste Aufgaben
1. Manifest + PNG-Icons aus `logo.svg` (`scripts/build/icons.mjs`, Budget ≤ 20 KB), `npm run shot` (`lib/browser.mjs` nutzen)
2. Storage-Interface `storage/idb.js` + `memory.js`; Einstellungen (Theme, Sprache) dorthin
3. Compiler: Sprach-/Addon-Packs mit Kategorien, Design-Assets (Maskottchen, Font)
4. Release-Ablauf: SBOM an den GitHub-Release (§17)
5. Trivy in CI (Abhängigkeiten, Secrets, Workflows bzw. SBOM); SHA-gepinnt, `permissions` minimal, kein Upload an Dritte
6. validate-packs gegen Basis-Branch (entfernte Ids nur mit `retired`, geänderter Pack hebt `version`) und UI-Abdeckung je Locale (Warnung)
7. RTL: Pfeil in „← Zurück“ zeigt falsch herum
8. Kleines `languages/es` – erst wenn Q4 entschieden ist

## Wartet auf den Maintainer
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Branch `feat/service-worker` committen/pushen/PR; Q1, Q3–Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics (ERGEBNIS Session 01)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Änderung an sw.js / ui/pwa.js / CSP → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Packs mit `minApp` > App-Version fallen aus der Sprachwahl – bei Tests die Version beachten (`compileAll({ version })`).
- Update-Toast nie per `render()` zeigen (wirft aus der laufenden Übung).
