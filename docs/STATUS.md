# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-06-trivy-ci](../tmp/agents/sessions/2026-12-16-06-trivy-ci/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15). Tag `v*` → Deploy + GitHub-Release mit SBOM (D37). `security.yml`: Trivy (Deps + Secrets), checksum-gepinnt (D38).
- App-Shell: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage, install), `ui/` (el, Router, Theme, Pack-Loader, Install, Views).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About.
- Installierbar: Manifest, Icons (D29), Screenshots (D30), Install-Button + Anleitungs-Dialog iOS/macOS/Firefox (D33).
- Storage: `core/storage/` (IndexedDB `flla`, Speicher-Fallback, D31). Theme, UI-Sprache, „installiert“ bleiben erhalten.
- Packs: `ui/en` + `ui/de` 1.3.0, `designs/default`, Sprach-Packs `es`, `en`, `de` (Rückrichtung) aus ¡Vamos!/Cheerio! (D35, `build/import-legacy.mjs`). Branch `feat/service-worker`, 118 Tests.
- Compiler (D34): alle Pack-Arten, Kategorien im Pack-JSON, `coverage` je Lernsprache, Design-Assets gehasht in `assets`.

## Nächste Aufgaben
1. validate-packs gegen Basis-Branch (entfernte Ids nur mit `retired`, geänderter Pack hebt `version`) und UI-Abdeckung je Locale (Warnung)
2. RTL: Pfeil in „← Zurück“ zeigt falsch herum
3. `navigator.storage.persist()` nach erster Lerneinheit + „Alles löschen“ in Settings (§7)
4. Firefox Desktop: aktuelle Web-App-Unterstützung prüfen, ggf. Text `install.firefoxDesktop` / D33 anpassen
5. App: Design-Assets laden (Font via `FontFace` nach SHA-256-Prüfung, Maskottchen per `<img>`, `mascot.url`/`font.url`, D34)
6. Wortlisten (wortlisten-daten.js + beispielsaetze.js) importieren – erst wenn die Niveau-Frage entschieden ist
7. App: Kurse anzeigen (Sprach-Pack laden, Lernsprache wählen); danach Manifest-Screenshots neu (`npm run shot -- --manifest`)

## Wartet auf den Maintainer
- **Q1 short_name:** vorläufig „Language App“ in Manifest + `apple-mobile-web-app-title`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Branch `feat/service-worker` committen/pushen/PR (erster Trivy-Lauf; `security` Pflicht-Check?); Q3, Q5, Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics
- **Wortlisten-Niveau:** Wörter ohne Karte (es ~520, en ~1200) haben kein Niveau – alle A1/A2, oder je Wortart eine Kategorie?
- Install-Anleitungen einmal auf echtem iPhone/Mac/Firefox-Android gegenprüfen

## Hinweise
- Start mit `node scripts/agent/context.mjs`; vor jedem neuen Script `scripts/INDEX.md`; ARCHITECTURE nur per `md-section.mjs`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest / Boot in app.js → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome)`. `.gitattributes` erzwingt LF (D32).
- Fremder Browser: `npm run shot -- '#/more' --ua '<UA>' --click '.install-button'`. Update-Toast nie per `render()`.
- Trivy-Update: `TRIVY_VERSION` + `TRIVY_SHA256` in security.yml zusammen (Dependabot macht das nicht).
- Sprach-Packs es/en/de sind generiert: Fehler in den alten Apps korrigieren, dann `node scripts/build/import-legacy.mjs --es … --en …`.
