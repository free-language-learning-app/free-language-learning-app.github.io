# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-12-kurse-anzeigen](../tmp/agents/sessions/2026-12-16-12-kurse-anzeigen/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15). Tag `v*` → Deploy + GitHub-Release mit SBOM (D37). `security.yml`: Trivy (Deps + Secrets), checksum-gepinnt (D38). PRs: `validate --base` gegen Basis-Branch (D39).
- App-Shell: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage, install), `ui/` (el, Router, Theme, Pack-Loader, Install, Views).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About.
- Installierbar: Manifest, Icons (D29), Screenshots (D30), Install-Button + Anleitungs-Dialog iOS/macOS/Firefox Android + Windows ≥ 143; Firefox macOS/Linux nur Offline-Hinweis (D33).
- Storage: `core/storage/` (IndexedDB `flla`, Speicher-Fallback, D31). Theme, UI-Sprache, „installiert“ bleiben erhalten. Settings → „Alles löschen“ (Stores + `flla-packs`, D40); `core/device-data.js` `requestPersistence()` noch unverdrahtet.
- Packs: `ui/en` + `ui/de` 1.6.0, `designs/default`, Sprach-Packs `es`, `en`, `de` (Rückrichtung) aus ¡Vamos!/Cheerio! (D35, `build/import-legacy.mjs`). Branch `feat/service-worker`, 139 Tests.
- Kurse (D42): `core/courses.js` (Pack × Lernsprache aus `coverage`), `settings.course`; `#/learn` = Kursübersicht oder Liste, `#/courses` wechselt. Design folgt dem Kurs noch nicht.
- Compiler (D34): alle Pack-Arten, Kategorien im Pack-JSON, `coverage` je Lernsprache, Design-Assets gehasht in `assets`. App lädt Font (FontFace nach SHA-256) und zeigt Maskottchen in Leerzuständen (D41); noch kein Pack mit Assets.

## Nächste Aufgaben
1. Lernansicht (Karteikarten) für den gewählten Kurs: beim ersten Mal Niveau wählen (`onboarding.chooseLevel`, `level.*`), Logik (Kartenauswahl, Leitner) zuerst in `core/`; nach der ersten Lerneinheit `requestPersistence(storage, navigator.storage, new Date())`; danach Manifest-Screenshots neu (`npm run shot -- --manifest`)
2. Wortlisten (wortlisten-daten.js + beispielsaetze.js) importieren – erst wenn die Niveau-Frage entschieden ist
3. Design `designs/es` mit Maskottchen (+ optional Font); dabei Design aus dem Kurs-Pack übernehmen (`pack.design`, heute nur im Pack-JSON, nicht in der Registry) und Font-Pfad im Browser prüfen

## Wartet auf den Maintainer
- **Q1 short_name:** vorläufig „Language App“ in Manifest + `apple-mobile-web-app-title`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Branch `feat/service-worker` committen/pushen/PR (erster Trivy-Lauf und erster `--base`-Lauf; `security` Pflicht-Check?); Q3, Q5, Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics
- **Wortlisten-Niveau:** Wörter ohne Karte (es ~520, en ~1200) haben kein Niveau – alle A1/A2, oder je Wortart eine Kategorie?
- Install-Anleitungen einmal auf echtem iPhone/Mac/Firefox-Android/Firefox-Windows gegenprüfen

## Hinweise
- Start mit Skill `session-start` (Haiku-Subagent, ruft `context.mjs` selbst); vor jedem neuen Script `scripts/INDEX.md`; ARCHITECTURE nur per `md-section.mjs`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner. `npm run format` repariert JS/JSON/YAML/CSS.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest / Boot in app.js → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome)`. `.gitattributes` erzwingt LF (D32).
- `shot --click` mit Zustand (Kurs wählen): nur eine `--theme`. Emojis im headless Chrome = Kästchen.
- RTL sichtbar prüfen: noch kein RTL-UI-Pack, `shot` hat kein `--dir` (Session 08).
- Fremder Browser: `npm run shot -- '#/more' --ua '<UA>' --click '.install-button'`. Update-Toast nie per `render()`.
- Trivy-Update: `TRIVY_VERSION` + `TRIVY_SHA256` in security.yml zusammen (Dependabot macht das nicht).
- Rückfragen: `confirmSheet()` aus `ui/confirm.js`. Neuer Cache mit Lernerdaten → `LEARNER_CACHES` (D40).
- Pack-Änderung: `npm run validate -- --base main` (Ids nur via `retired`, `version` heben). Sprach-Packs es/en/de sind generiert: Fehler in den alten Apps korrigieren, dann `node scripts/build/import-legacy.mjs --es … --en …`.
