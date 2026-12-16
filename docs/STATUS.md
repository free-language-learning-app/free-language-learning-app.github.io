# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-03-compiler-packs](../tmp/agents/sessions/2026-12-16-03-compiler-packs/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15).
- App-Shell: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage, install), `ui/` (el, Router, Theme, Pack-Loader, Install, Views).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About.
- Installierbar: Manifest, Icons (D29), Screenshots (D30), Install-Button + Anleitungs-Dialog iOS/macOS/Firefox (D33).
- Storage: `core/storage/` (IndexedDB `flla`, Speicher-Fallback, D31). Theme, UI-Sprache, „installiert“ bleiben erhalten.
- Packs: `ui/en` + `ui/de` 1.3.0, `designs/default`. Noch kein Sprach-Pack (Q4). Branch `feat/service-worker`, 102 Tests.
- Compiler (D34): alle Pack-Arten, Kategorien im Pack-JSON, `coverage` je Lernsprache, Design-Assets gehasht in `assets`.

## Nächste Aufgaben
1. Release-Ablauf: SBOM an den GitHub-Release (§17)
2. Trivy in CI (Abhängigkeiten, Secrets, Workflows bzw. SBOM); SHA-gepinnt, `permissions` minimal, kein Upload an Dritte
3. validate-packs gegen Basis-Branch (entfernte Ids nur mit `retired`, geänderter Pack hebt `version`) und UI-Abdeckung je Locale (Warnung)
4. RTL: Pfeil in „← Zurück“ zeigt falsch herum
5. `navigator.storage.persist()` nach erster Lerneinheit + „Alles löschen“ in Settings (§7)
6. Firefox Desktop: aktuelle Web-App-Unterstützung prüfen, ggf. Text `install.firefoxDesktop` / D33 anpassen
7. App: Design-Assets laden (Font via `FontFace` nach SHA-256-Prüfung, Maskottchen per `<img>`, `mascot.url`/`font.url`, D34)
8. Kleines `languages/es` – erst wenn Q4 entschieden ist; danach Manifest-Screenshots neu (`npm run shot -- --manifest`)

## Wartet auf den Maintainer
- **Q1 short_name:** vorläufig „Language App“ in Manifest + `apple-mobile-web-app-title`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Branch `feat/service-worker` committen/pushen/PR; Q3–Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics
- Install-Anleitungen einmal auf echtem iPhone/Mac/Firefox-Android gegenprüfen

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest / Boot in app.js → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome)`. `.gitattributes` erzwingt LF (D32).
- Fremden Browser ansehen: `npm run shot -- '#/more' --ua '<UA>' --click '.install-button'`.
- Update-Toast nie per `render()` zeigen (wirft aus der laufenden Übung).
