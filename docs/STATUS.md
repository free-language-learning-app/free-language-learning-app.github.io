# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-21-release-erste-version](../tmp/agents/sessions/2026-12-16-21-release-erste-version/ERGEBNIS.md) · Phase 2 fertig (Release v0.20.0 lokal), Phase 3 als Nächstes
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15). Tag `v*` → Deploy + GitHub-Release mit SBOM (D37). `security.yml`: Trivy (Deps + Secrets), checksum-gepinnt (D38). PRs: `validate --base` gegen Basis-Branch (D39).
- App-Shell: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage, install), `ui/` (el, Router, Theme, Pack-Loader, Install, Views). Packs im Speicher via `core/pack-cache.js` (geteilte Ladung, eine Version je Pack).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About.
- Installierbar: Manifest, Icons (D29), Screenshots (D30, zeigen eine Karteikarte; `shot --manifest` klickt selbst), Install-Button + Anleitungs-Dialog iOS/macOS/Firefox Android + Windows ≥ 143; Firefox macOS/Linux nur Offline-Hinweis (D33).
- Storage: `core/storage/` (IndexedDB `flla`, Speicher-Fallback, D31). Theme, UI-Sprache, „installiert“ bleiben erhalten. Settings → „Alles löschen“ (Stores + `flla-packs`, D40); `requestPersistence()` nach der ersten fertigen Lernrunde.
- Packs: `ui/en` + `ui/de` 1.10.0, `designs/default`, `designs/es` 1.1.0 (Sol, Maskottchen, Font Nunito OFL variabel), Sprach-Packs `es`, `en`, `de` (Rückrichtung) aus ¡Vamos!/Cheerio! (D35, `build/import-legacy.mjs`). `main` lokal = `feat/service-worker` + `chore(release): v0.20.0`, Tag `v0.20.0` lokal, nicht gepusht. `core/` 93,9 % Zeilen.
- Kurse (D42): `core/courses.js` (Pack × Lernsprache aus `coverage`), `settings.course`; `#/learn` = Kursübersicht oder Liste, `#/courses` wechselt. Design: eigene Wahl in Einstellungen (`settings.design`, `activeDesign`, D46), sonst Kurs-Design (D45).
- Lernen (D43): Niveau je Kurs (`courses`), `core/leitner.js` (Boxen, Kartenauswahl), `core/learner-store.js`, Karteikarten-Runde `ui/views/flashcards.js` (Space/←/→, Wischen bei aufgedeckter Karte via `core/swipe.js`, Flick-Speed der letzten 100 ms; E2E `agent/e2e-swipe.mjs`). Tipp-Test `#/test` (D44): `core/answer-check.js`, `rateTest` bis Box 5, Box 0–1 Erkennen, 2+ Produktion. Keine XP.
- Compiler (D34): alle Pack-Arten, Kategorien im Pack-JSON, `coverage` je Lernsprache, Design-Assets gehasht in `assets`. App lädt Font (FontFace nach SHA-256, `font.weight` als Deskriptor, D46) und zeigt Maskottchen in Leerzuständen (D41); E2E `agent/e2e-design.mjs`.

## Nächste Aufgaben
1. Nach Freigabe: `git push origin main` + `git push origin v0.20.0`, Deploy beobachten (`gh run watch`), Live-Seite About = 0.20.0, `gh release view v0.20.0` listet SBOM (Skill `release` 5–6)
2. Phase 3: Pack-Manager-Ansicht und Pack-Update-Ablauf (ROADMAP Phase 3)
3. Wortlisten (wortlisten-daten.js + beispielsaetze.js) importieren – erst wenn die Niveau-Frage entschieden ist

## Wartet auf den Maintainer
- **Q1 short_name:** vorläufig „Language App“ in Manifest + `apple-mobile-web-app-title`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- **Push `main` + Tag `v0.20.0`** (erster Trivy-Lauf; `security` Pflicht-Check?); Q3, Q5, Q6 in ARCHITECTURE §19; Repo-Kurzbeschreibung + Topics
- **Wortlisten-Niveau:** Wörter ohne Karte (es ~520, en ~1200) haben kein Niveau – alle A1/A2, oder je Wortart eine Kategorie?
- Install-Anleitungen einmal auf echtem iPhone/Mac/Firefox-Android/Firefox-Windows gegenprüfen; Wischen auf echtem Handy (Emulation grün)

## Hinweise
- Start mit Skill `session-start` (Haiku-Subagent, ruft `context.mjs` selbst); vor jedem neuen Script `scripts/INDEX.md`; `npm run check` vor „fertig“, `node --test` ohne Ordner, `npm run format` (Biome); ARCHITECTURE nur per `md-section.mjs`.
- Änderung an `core/swipe.js` oder Karteikarten-View → `node scripts/agent/e2e-swipe.mjs`. Design/Font → `node scripts/agent/e2e-design.mjs`.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest / Boot in app.js → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)`. `.gitattributes` erzwingt LF (D32).
- Test-Ansicht: `shot … --click '.course-row' --click '.course-row' --click 'a[href="#/test"]'`. `shot --click` ist wiederholbar (Reihenfolge); mit Zustand (Kurs wählen) nur eine `--theme`. Formatter = Biome. Emojis unter WSL: `launchChrome` holt Segoe UI Emoji aus Windows (`tmp/emoji-font/`).
- Fremder Browser: `npm run shot -- '#/more' --ua '<UA>' --click '.install-button'`. Update-Toast nie per `render()`. RTL: kein RTL-UI-Pack, `shot` ohne `--dir`.
- Trivy-Update: `TRIVY_VERSION` + `TRIVY_SHA256` zusammen. Rückfragen: `confirmSheet()`. Neuer Cache mit Lernerdaten → `LEARNER_CACHES` (D40).
- Packs nur über `loadPack(entry)` (`ui/packs.js`): Hash-Prüfung + Cache; nie selbst `fetch`.
- Pack-Änderung: `npm run validate -- --base main` (Ids nur via `retired`, `version` heben). Sprach-Packs es/en/de sind generiert: Fehler in den alten Apps korrigieren, dann `node scripts/build/import-legacy.mjs --es … --en …`.
