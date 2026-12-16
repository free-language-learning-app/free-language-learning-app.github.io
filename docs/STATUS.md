# Status – Einstieg für jede Session

Stand: 2026-12-16 · Letzte Session: [2026-12-16-36-roadmap-abgleich](../tmp/agents/sessions/2026-12-16-36-roadmap-abgleich/ERGEBNIS.md) · v0.31.0 live · Phase 3 läuft
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig, inkl. Repo-/Org-Einstellungen (Environment `github-pages` nur `v*`, Secret Scanning + Push Protection, PVR, Branch Protection `main` mit Pflicht-Check `check`, Org ohne fremde Pages). `check` = Lint + Tests + Validate + Build (Packs, SBOM, Budgets §15). Tag `v*` → Deploy + GitHub-Release mit SBOM (D37). `security.yml`: Trivy (Deps + Secrets), checksum-gepinnt (D38). PRs: `validate --base` gegen Basis-Branch (D39).
- App-Shell: `src/index.html` (CSP), `app.js`, `core/` (i18n, design, packs, settings, storage, install), `ui/` (el, Router, Theme, Pack-Loader, Install, Views). Packs im Speicher via `core/pack-cache.js` (geteilte Ladung, eine Version je Pack).
- Offline: `sw.js` precacht die Shell, Packs in `flla-packs` (D27). Update-Prüfung automatisch nur beim Start (D28), sonst About. Pack-Manager `#/packs` + Hintergrund-Pack-Update beim Start (`settings.autoUpdatePacks`, `core/pack-store.js`, D47); App-Version aus gestempelter `app.config.json`. Registry-`changes` im Toast, Badge „N Updates“ bei Auto-Update aus (D48). E2E in `e2e-sw` (neu gespeichert, alt gelöscht, keine Doppel-Downloads, Toast, Badge, `needsApp` → App-Update).
- Installierbar: Manifest, Icons (D29), Screenshots (D30, zeigen eine Karteikarte; `shot --manifest` klickt selbst), Install-Button + Anleitungs-Dialog iOS/macOS/Firefox Android + Windows ≥ 143; Firefox macOS/Linux nur Offline-Hinweis (D33).
- Storage: `core/storage/` (IndexedDB `flla`, Speicher-Fallback, D31). Theme, UI-Sprache, „installiert“ bleiben erhalten. Settings → „Alles löschen“ (Stores + `flla-packs`, D40); `requestPersistence()` nach der ersten fertigen Lernrunde. Backup (D49, `core/backup.js`): Export/Import in Settings (Import ersetzt), Erinnerungs-Toast alle 30 Tage ab 20 gelernten Wörtern; Import erkennt auch ¡Vamos!/Cheerio!-Dateien und führt zusammen (D56, `core/legacy-import.js`); E2E `agent/e2e-backup.mjs`. Migrationen (D50, `core/storage/migrate.js`): `meta.db.dbVersion`, Kette append-only, Fehler → Sitzung im Speicher.
- Seiten: `#/privacy` (gespeichert/wo, was rausgeht, löschen, Link `PRIVACY.md`), About mit Spenden-Abschnitt aus `app.config.json` `donate` (`core/app-config.js` lässt nur https durch).
- Packs: `ui/en` + `ui/de` 1.15.0, `designs/default`, `designs/es` 1.1.0 (Sol, Maskottchen, Font Nunito OFL variabel), Sprach-Packs `es`, `en`, `de` (Rückrichtung) 1.1.0 aus ¡Vamos!/Cheerio! (D35, `build/import-legacy.mjs`), inkl. Wortlisten je Wortart A1/A2 (D52); de-Pack 146,5/250 KB gzip (D54). Release v0.31.0 live (Pages + GitHub-Release mit SBOM). `core/` 93,9 % Zeilen.
- Kurse (D42): `core/courses.js` (Pack × Lernsprache aus `coverage`), `settings.course`; `#/learn` = Kursübersicht oder Liste, `#/courses` wechselt. Design: eigene Wahl in Einstellungen (`settings.design`, `activeDesign`, D46), sonst Kurs-Design (D45).
- Lernen (D43): Niveau je Kurs (`courses`), `core/leitner.js` (Boxen, Kartenauswahl), `core/learner-store.js`, Karteikarten-Runde `ui/views/flashcards.js` (Space/←/→, Wischen bei aufgedeckter Karte via `core/swipe.js`, Flick-Speed der letzten 100 ms; E2E `agent/e2e-swipe.mjs`). Tipp-Test `#/test` (D44): `core/answer-check.js`, `rateTest` bis Box 5, Box 0–1 Erkennen, 2+ Produktion. Keine XP.
- Pack-Split (D53): Sprach-Pack > 150 KB gzip → Basis + `tr-<lang>`-Datei je Lernsprache (`translationFiles` in der Registry); Kurs lädt via `loadCourse` nur Basis + Lernsprache. Schwelle 250 KB (D54), greift heute nicht (de 146,5 KB).
- Compiler (D34): alle Pack-Arten, Kategorien im Pack-JSON, `coverage` je Lernsprache, Design-Assets gehasht in `assets`. App lädt Font (FontFace nach SHA-256, `font.weight` als Deskriptor, D46) und zeigt Maskottchen in Leerzuständen (D41); E2E `agent/e2e-design.mjs`.

## Nächste Aufgaben
1. ¡Vamos!-Export (uncommittet in `../spanish-learning-app`, Branch `feature/oberflaeche`) committen + dort Pages deployen – nach Zustimmung des Maintainers
2. Sobald ein Sprach-Pack geteilt wird (> 250 KB): E2E für geteiltes Pack (Kurs lernen, offline, Lernsprache wechseln); bis dahin per `compileAll({ splitAbove: 0 })` testbar
3. default-Design: `cheers`/`comfort` (en, de) ergänzen, Pack-Version heben (ROADMAP Phase 4, Humor)
4. Issue-Templates (Bug, Idee, neue Sprache), PR-Template, `CODE_OF_CONDUCT.md` (ROADMAP Phase 3); danach `codeql.yml` + `scorecard.yml` (SHA-gepinnt, least privilege)

## Wartet auf den Maintainer
- Repo-Kurzbeschreibung + Topics; Branch Protection: „Require review from Code Owners“ erst, wenn es einen zweiten Reviewer gibt (eigene PRs kann man nicht selbst freigeben)
- Install-Anleitungen einmal auf echtem iPhone/Mac/Firefox-Android/Firefox-Windows gegenprüfen; Wischen auf echtem Handy (Emulation grün)

## Hinweise
- Start mit Skill `session-start` (Haiku-Subagent, ruft `context.mjs` selbst); vor jedem neuen Script `scripts/INDEX.md`; `npm run check` vor „fertig“, `node --test` ohne Ordner, `npm run format` (Biome); ARCHITECTURE nur per `md-section.mjs`; neue JS/CSS-Datei in `src/` → `node scripts/agent/license-header.mjs --fix` (D55).
- Änderung an `core/swipe.js` oder Karteikarten-View → `node scripts/agent/e2e-swipe.mjs`. Design/Font → `node scripts/agent/e2e-design.mjs`. Backup/Import → `node scripts/agent/e2e-backup.mjs`.
- Änderung an sw.js / ui/pwa.js / CSP / Manifest / Boot in app.js → `npm run build && node scripts/agent/e2e-sw.mjs`.
- Ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)`. `.gitattributes` erzwingt LF (D32). Test-Ansicht: `shot … --click '.course-row' --click '.course-row' --click 'a[href="#/test"]'`. `shot --click` ist wiederholbar (Reihenfolge); mit Zustand (Kurs wählen) nur eine `--theme`. Formatter = Biome. Emojis unter WSL: `launchChrome` holt Segoe UI Emoji aus Windows (`tmp/emoji-font/`). Unter `tmp/` ist nur `tmp/agents/` versioniert; neue Ausgabe-Ordner in `.gitignore`.
- Fremder Browser: `npm run shot -- '#/more' --ua '<UA>' --click '.install-button'`. Toasts nie per `render()` (Backup-Toast: `showBackupToast`) (Stapel `#toasts`, `place()` in `ui/toast.js`); Badges über `syncPackBadges()`. RTL: kein RTL-UI-Pack, `shot` ohne `--dir`.
- Job `check` in `ci.yml` ist Pflicht-Check für `main` (Branch Protection): beim Umbenennen dort mitziehen. `trivy` bewusst nicht Pflicht.
- Trivy-Update: `TRIVY_VERSION` + `TRIVY_SHA256` zusammen. Rückfragen: `confirmSheet()`. Neuer Cache mit Lernerdaten → `LEARNER_CACHES` (D40) und Datenschutz-Texte + `PRIVACY.md` mitziehen. Externe Links nur über `outLink()`.
- Packs nur über `loadPack(entry)` (`ui/packs.js`): Hash-Prüfung + Cache; nie selbst `fetch`. Sprach-Packs in Views über `loadCourse(entry, from)` (geteilte Packs, D53). Kein Prettier – Biome. Cache `flla-packs` nur über `ui/pack-store.js`; Kurs-Verhalten im E2E erst nach Klick auf `.course-row` (frischer Browser hat keinen Kurs); Pack-Schlüssel = Ordner + id (`designs/es`). Erste echte Migration (Version 2) → Backup-Import mitziehen (alte Backup-Dateien, siehe ERGEBNIS 29).
- Build entfernt ganzzeilige Kommentare (D51, Shell 43/60 KB). Bricht er mit „cannot strip“ ab: Backtick/Quote in einem Regex → `new RegExp("…")` oder Zeichenklasse mit Escape.
- Neues Thema in den alten Apps: `THEMES` (`scripts/lib/legacy.mjs`) + `LEGACY_THEME_IDS` (core) zusammen; `splitAnswers` nur in `core/legacy-import.js`.
- Pack-Änderung: `npm run validate -- --base main` (Ids nur via `retired`, `version` heben). Sprach-Packs es/en/de sind generiert: Fehler in den alten Apps korrigieren, dann `node scripts/build/import-legacy.mjs --es ../spanish-learning-app --en tmp/english-learning-app` (es-Branch `feature/oberflaeche`; zweiter Lauf „0 new“).
