# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-01-storage-einstellungen](../tmp/agents/sessions/2026-12-16-01-storage-einstellungen/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15).
- App-Shell steht: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage), `ui/` (el, Router, Theme, Pack-Loader, Views).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About.
- Installierbar: Manifest, Icons (`npm run icons`, D29), Screenshots narrow + wide (`npm run shot -- --manifest`, nicht precacht, D30).
- Storage: `core/storage/` (IndexedDB `flla`, alle Stores §7; Speicher-Fallback, D31). Theme + UI-Sprache bleiben erhalten.
- `npm run shot` für visuelle Checks (hell + dunkel, `--lang`, `--width`); CDP-Helfer in `scripts/lib/cdp.mjs`.
- Packs: `ui/en` + `ui/de` 1.2.0, `designs/default`. Noch kein Sprach-Pack (Q4). Branch `feat/service-worker`, 92 Tests.

## Nächste Aufgaben
1. Install-Button `ui/install.js` (§13: beforeinstallprompt, Anleitungen iOS/macOS/Firefox)
2. Compiler: Sprach-/Addon-Packs mit Kategorien, Design-Assets (Maskottchen, Font)
3. Release-Ablauf: SBOM an den GitHub-Release (§17)
4. Trivy in CI (Abhängigkeiten, Secrets, Workflows bzw. SBOM); SHA-gepinnt, `permissions` minimal, kein Upload an Dritte
5. validate-packs gegen Basis-Branch (entfernte Ids nur mit `retired`, geänderter Pack hebt `version`) und UI-Abdeckung je Locale (Warnung)
6. RTL: Pfeil in „← Zurück“ zeigt falsch herum
7. `navigator.storage.persist()` nach erster Lerneinheit + „Alles löschen“ in Settings (§7)
8. Kleines `languages/es` – erst wenn Q4 entschieden ist; danach Manifest-Screenshots neu (`npm run shot -- --manifest`)

## Wartet auf den Maintainer
- **Q1 short_name:** vorläufig „Language App“ in Manifest + `apple-mobile-web-app-title`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Branch `feat/service-worker` committen/pushen/PR; Q3–Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Logo geändert → `npm run icons` (sonst rot: `manifest.test.mjs`). Lern-Screen sichtbar geändert → `npm run shot -- --manifest`.
- E2E ohne Chrome im PATH: `CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome)`. `.gitattributes` erzwingt LF (D32).
- Update-Toast nie per `render()` zeigen (wirft aus der laufenden Übung).
