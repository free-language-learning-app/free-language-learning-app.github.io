# Sessions – Index

Eine Zeile pro Session, neueste unten. Suchen: `grep -i <stichwort> tmp/agents/sessions/INDEX.md`.
Zeilen schreibt `node scripts/agent/session-close.mjs` (Skill session-end).

| Datum | Session | Thema | Ergebnis | Status |
|---|---|---|---|---|
| 2026-12-16 | [01-storage-einstellungen](2026-12-16-01-storage-einstellungen/ERGEBNIS.md) | Storage-Interface, Einstellungen in IndexedDB | Theme + Sprache bleiben; E2E-Offline-Check repariert | ✅ |
| 2026-12-16 | [02-install-button](2026-12-16-02-install-button/ERGEBNIS.md) | Install-Button nach §13 | Prompt, Anleitungs-Dialog iOS/macOS/Firefox, Setting installed | ✅ |
| 2026-12-16 | [03-compiler-packs](2026-12-16-03-compiler-packs/ERGEBNIS.md) | Compiler für Sprach-/Addon-Packs und Assets | Kategorien eingebettet, Coverage, gehashte Design-Assets | ✅ |
| 2026-12-16 | [04-sprachpakete-import](2026-12-16-04-sprachpakete-import/ERGEBNIS.md) | Sprach-Packs es/en/de aus ¡Vamos!/Cheerio! | 3 Packs, beide Richtungen, Import-Script, D35 | ✅ |
| 2026-12-16 | [05-release-sbom](2026-12-16-05-release-sbom/ERGEBNIS.md) | SBOM an den GitHub-Release | pages.yml-Job release, Notes aus CHANGELOG, D37 | ✅ |
| 2026-12-16 | [06-trivy-ci](2026-12-16-06-trivy-ci/ERGEBNIS.md) | Trivy-Scan in CI | security.yml, checksum-gepinnt, D38 | ✅ |
| 2026-12-16 | [07-validate-basis-branch](2026-12-16-07-validate-basis-branch/ERGEBNIS.md) | validate-packs gegen Basis-Branch | pack-diff.mjs, --base, CI auf PRs, D39 | ✅ |
| 2026-12-16 | [08-rtl-pfeil](2026-12-16-08-rtl-pfeil/ERGEBNIS.md) | RTL-Pfeil im Zurück-Link | Pfeil-Span, unter dir=rtl gespiegelt | ✅ |
| 2026-12-16 | [09-alles-loeschen](2026-12-16-09-alles-loeschen/ERGEBNIS.md) | Alles löschen + persist() | Settings-Löschen, requestPersistence im Core, D40 | 🟡 |
| 2026-12-16 | [10-firefox-webapps](2026-12-16-10-firefox-webapps/ERGEBNIS.md) | Firefox-Desktop Web-Apps prüfen | firefox-windows ab 143 mit Schritte-Dialog | ✅ |
| 2026-12-16 | [11-design-assets](2026-12-16-11-design-assets/ERGEBNIS.md) | Design-Assets: Font und Maskottchen laden | FontFace nach Hash-Prüfung, Maskottchen-Slot, SW cacht Assets | ✅ |
| 2026-12-16 | [12-kurse-anzeigen](2026-12-16-12-kurse-anzeigen/ERGEBNIS.md) | Kurse anzeigen und Lernsprache wählen | Kursliste, Kursübersicht, settings.course, D42 | ✅ |
| 2026-12-16 | [13-lernansicht](2026-12-16-13-lernansicht/ERGEBNIS.md) | Lernansicht: Niveau-Wahl und Karteikarten | Leitner-Logik in core, Karteikarten-Runde, 145 Tests grün | ✅ |
| 2026-12-16 | [14-manifest-screenshots](2026-12-16-14-manifest-screenshots/ERGEBNIS.md) | Manifest-Screenshots mit Lernansicht | Karteikarte im Manifest, Emojis unter WSL | ✅ |
| 2026-12-16 | [15-tipp-test](2026-12-16-15-tipp-test/ERGEBNIS.md) | Tipp-Test #/test mit Antwortprüfung | Test läuft, Leitner bis Box 5, 155 Tests | ✅ |
| 2026-12-16 | [16-wischgesten-karten](2026-12-16-16-wischgesten-karten/ERGEBNIS.md) | Wischgesten für Karteikarten | Swipe gut/nochmal, Reduced-Motion, term-Listen mit Komma | ✅ |
| 2026-12-16 | [17-design-es](2026-12-16-17-design-es/ERGEBNIS.md) | Design-Pack es, Design folgt Kurs | Sol-Design, courseDesign, Registry-Feld design, D45 | ✅ |
| 2026-12-16 | [18-wischgesten-touch](2026-12-16-18-wischgesten-touch/ERGEBNIS.md) | Wischgesten per Touch-Emulation gegenprüfen | E2E-Skript, Flick-Speed am Ende gemessen | ✅ |
| 2026-12-16 | [19-pack-speicher](2026-12-16-19-pack-speicher/ERGEBNIS.md) | Sprach-Pack im Speicher halten | core/pack-cache.js: geteilte Ladung, eine Version je Pack | ✅ |
| 2026-12-16 | [20-design-auswahl](2026-12-16-20-design-auswahl/ERGEBNIS.md) | Design-Auswahl in Einstellungen, Nunito-Font | settings.design, Font-Pfad per E2E geprüft | ✅ |
| 2026-12-16 | [21-release-erste-version](2026-12-16-21-release-erste-version/ERGEBNIS.md) | Release erste lernbare Version v0.20.0 | v0.20.0 live, Release mit SBOM | ✅ |
| 2026-12-16 | [22-repo-einstellungen](2026-12-16-22-repo-einstellungen/ERGEBNIS.md) | Repo- und Org-Einstellungen gesetzt | Pages nur v*, Secret Scanning, PVR, Branch Protection | ✅ |
| 2026-12-16 | [23-pack-manager](2026-12-16-23-pack-manager/ERGEBNIS.md) | Pack-Manager-Ansicht und Pack-Updates | #/packs, Auto-Update, App-Version gestempelt (D47) | ✅ |
| 2026-12-16 | [24-e2e-pack-update](2026-12-16-24-e2e-pack-update/ERGEBNIS.md) | E2E Pack-Update beim Start | e2e-sw 20/20, Doppel-Download Kurs-Pack behoben | ✅ |
| 2026-12-16 | [25-einstellungen-datenschutz](2026-12-16-25-einstellungen-datenschutz/ERGEBNIS.md) | Datenschutz-Seite, PRIVACY.md, Spenden-Link | Privacy-Seite, About-Spenden, PRIVACY.md, UI-Packs 1.12.0 | ✅ |
| 2026-12-16 | [26-pack-update-hinweise](2026-12-16-26-pack-update-hinweise/ERGEBNIS.md) | Pack-Updates: changes-Toast und Badge | Toast mit changes, Badge N Updates, E2E grün | ✅ |
| 2026-12-16 | [27-backup-export-import](2026-12-16-27-backup-export-import/ERGEBNIS.md) | Backup Export/Import, Erinnerung, Datenschutztexte | Eigenes Backup fertig, Legacy-Import offen | 🟡 |
| 2026-12-16 | [28-needsapp-e2e](2026-12-16-28-needsapp-e2e/ERGEBNIS.md) | E2E für needsApp in e2e-sw | needsApp-Szenario + Reload-Race behoben, 32/32 grün | ✅ |
| 2026-12-16 | [29-storage-migrationen](2026-12-16-29-storage-migrationen/ERGEBNIS.md) | Storage-Migrationen meta.dbVersion | migrate.js, D50, Speicher-Fallback bei Fehler | ✅ |
| 2026-12-16 | [30-app-shell-budget](2026-12-16-30-app-shell-budget/ERGEBNIS.md) | App-Shell-Budget entlasten | Build entfernt Kommentarzeilen, Shell 43/60 KB (D51) | ✅ |
| 2026-12-16 | [31-wortlisten-import](2026-12-16-31-wortlisten-import/ERGEBNIS.md) | Wortlisten je Wortart importiert | es/en/de +3350 Karten A1/A2, D52 | ✅ |
| 2026-12-16 | [32-sprach-pack-split](2026-12-16-32-sprach-pack-split/ERGEBNIS.md) | Sprach-Pack-Split nach Lernsprache | Compiler teilt >150 KB, App lädt Basis+Sprache | ✅ |
| 2026-12-16 | [33-neues-release](2026-12-16-33-neues-release/ERGEBNIS.md) | Release v0.31.0 | live, GitHub-Release mit SBOM, D54, D55 | ✅ |
| 2026-12-16 | [34-legacy-export](2026-12-16-34-legacy-export/ERGEBNIS.md) | Fortschritt aus ¡Vamos!/Cheerio! übernehmen | Export in ¡Vamos!, Import mit Merge (D56) | ✅ |
| 2026-12-16 | [35-tmp-aufraeumen](2026-12-16-35-tmp-aufraeumen/ERGEBNIS.md) | tmp/ aus Git nehmen | shots, e2e-backup, emoji-font ignoriert | ✅ |
| 2026-12-16 | [36-roadmap-abgleich](2026-12-16-36-roadmap-abgleich/ERGEBNIS.md) | ROADMAP mit echtem Stand abgleichen | ROADMAP korrigiert, ui/de und Budgets abgehakt | ✅ |
| 2026-12-16 | [37-default-design-humor](2026-12-16-37-default-design-humor/ERGEBNIS.md) | Humor-Sprüche im Tipp-Test, default-Design | Cheers/Trost im Test, default 1.1.0, D58 | ✅ |
| 2026-12-16 | [38-issue-templates](2026-12-16-38-issue-templates/ERGEBNIS.md) | Issue-/PR-Templates, Code of Conduct | Formulare, PR-Checkliste, CoC (CC 2.1) angelegt | ✅ |
| 2026-12-16 | [39-codeql-scorecard](2026-12-16-39-codeql-scorecard/ERGEBNIS.md) | CodeQL- und Scorecard-Workflows | beide Workflows SHA-gepinnt, check grün | ✅ |
| 2026-12-16 | [40-code-scanning-funde](2026-12-16-40-code-scanning-funde/ERGEBNIS.md) | Code-Scanning-Funde behoben | 15 CodeQL-Funde behoben, SECURITY.md verlinkt | ✅ |
| 2026-12-16 | [41-alerts-pruefen](2026-12-16-41-alerts-pruefen/ERGEBNIS.md) | CodeQL-Alert #23 prüfen | Alert 23 fixed, nur Scorecard-Alerts offen | ✅ |
| 2026-12-16 | [42-e2e-design-fehler](2026-12-16-42-e2e-design-fehler/ERGEBNIS.md) | e2e-design-Fehler klären | nicht reproduzierbar; startDevServer erkennt belegten Port | ✅ |
| 2026-12-16 | [43-confetti-anzeige](2026-12-16-43-confetti-anzeige/ERGEBNIS.md) | Confetti aus dem Design anzeigen | Konfetti am Rundenende, Reduced Motion aus, E2E | ✅ |
| 2026-12-16 | [44-update-version-telefon](2026-12-16-44-update-version-telefon/ERGEBNIS.md) | Update kam nicht aufs Telefon | Tag v0.36.7 gepusht, Release-Skill prüft Tag-Push | ✅ |
| 2026-12-16 | [45-gamification-streak](2026-12-16-45-gamification-streak/ERGEBNIS.md) | Lernserie mit Serienschutz | Streak auf Lernkarte, Serienschutz, D60 | ✅ |
| 2026-12-16 | [46-kategorien-waehlbar](2026-12-16-46-kategorien-waehlbar/ERGEBNIS.md) | Kategorien für Karteikarten wählbar | Themen-Checkboxen, levelCards-Filter, D61, e2e-topics | ✅ |
| 2026-12-16 | [47-karte-umdrehen](2026-12-16-47-karte-umdrehen/ERGEBNIS.md) | Karteikarte umdrehen wie in ¡Vamos! | Ganze Karte tippbar, hin und zurück, E2E grün | ✅ |
| 2026-12-17 | [01-release-pages](2026-12-17-01-release-pages/ERGEBNIS.md) | Release nicht auf Pages ladbar | Tag nur lokal; release-push.mjs + Startwarnung | ✅ |
| 2026-12-17 | [02-gamification-tagesziel](2026-12-17-02-gamification-tagesziel/ERGEBNIS.md) | Gamification: Tagesziel und XP | XP je Bewertung, Tagesziel 50 XP, Anzeige | ✅ |
| 2026-12-17 | [03-gamification-tageszielwahl](2026-12-17-03-gamification-tageszielwahl/ERGEBNIS.md) | Tagesziel wählbar | settings.dailyGoal 20/50/100/150, Auswahl in Einstellungen | ✅ |
| 2026-12-17 | [04-gamification-abzeichen](2026-12-17-04-gamification-abzeichen/ERGEBNIS.md) | Gamification: Abzeichen (core/badges.js) | 9 berechnete Abzeichen auf der Lernkarte (D63) | ✅ |
| 2026-12-17 | [05-gamification-wochenrueckblick](2026-12-17-05-gamification-wochenrueckblick/ERGEBNIS.md) | Gamification: Wochenrückblick | Rückblick 7 Tage auf Lernkarte, newCards, D64 | ✅ |
| 2026-12-17 | [06-gamification-ruhemodus](2026-12-17-06-gamification-ruhemodus/ERGEBNIS.md) | Gamification: Ruhemodus | calmMode-Einstellung blendet Belohnungen aus (D65) | ✅ |
| 2026-12-17 | [07-gamification-spenden](2026-12-17-07-gamification-spenden/ERGEBNIS.md) | Spenden-Hinweis nach 30-Tage-Serie | Hinweis auf Lernkarte, 90 Tage Pause, D66 | ✅ |
| 2026-12-17 | [08-gamification-ereignisse](2026-12-17-08-gamification-ereignisse/ERGEBNIS.md) | Ereignis-Abzeichen Nachteule, Frühaufsteher, Fehlerfrei | 3 Abzeichen über days-Zähler, D67, check grün | ✅ |
| 2026-12-17 | [09-gamification-raenge](2026-12-17-09-gamification-raenge/ERGEBNIS.md) | Gamification: Ränge pro Kurs | Rang 1–6 nach Wörtern, Namen aus Design | ✅ |
| 2026-12-17 | [10-sticker-album](2026-12-17-10-sticker-album/ERGEBNIS.md) | Sticker-Album je Thema und Niveau | Album auf Lernkarte, D69, Roadmap Pack-PR-Action | ✅ |
| 2026-12-17 | [11-feiern-gamification](2026-12-17-11-feiern-gamification/ERGEBNIS.md) | Feiern am Rundenende (Rang, Sticker, Ziel) | Feier-Box mit Maskottchen, D70, E2E grün | ✅ |
| 2026-12-17 | [12-webaudio-toene](2026-12-17-12-webaudio-toene/ERGEBNIS.md) | WebAudio-Töne als Opt-in | Töne in Einstellungen, stumm im Ruhemodus (D71) | ✅ |
| 2026-12-17 | [13-sichtpruefung-feiern](2026-12-17-13-sichtpruefung-feiern/ERGEBNIS.md) | Sichtprüfung Feier-Box und Sticker-Box | beide korrekt; Link-Button-Stil behoben, 3 Befunde offen | ✅ |
| 2026-12-17 | [14-optik-befunde](2026-12-17-14-optik-befunde/ERGEBNIS.md) | Optische Befunde: Zeilen, Summary, Sticker-Album | Alle drei behoben, check grün | ✅ |
| 2026-12-17 | [15-pack-pr-pruefung](2026-12-17-15-pack-pr-pruefung/ERGEBNIS.md) | Pack-PR-Prüfung als GitHub Action | pack-report mit Job Summary, Überschneidungs-Hinweis, URL-Prüfung | ✅ |
| 2026-12-17 | [16-sprachausgabe-karten](2026-12-17-16-sprachausgabe-karten/ERGEBNIS.md) | Sprachausgabe auf Karteikarten | Anhören/Beispiel-Knöpfe, Tempo-Regler, Online-Stimmen Opt-in | ✅ |
| 2026-12-17 | [17-e2e-smoke-axe](2026-12-17-17-e2e-smoke-axe/ERGEBNIS.md) | E2E-Smoke + axe-Scan in CI | e2e-smoke.mjs, CI-Job e2e, axe-core, D74 | ✅ |
| 2026-12-17 | [18-grammatik-schema](2026-12-17-18-grammatik-schema/ERGEBNIS.md) | Grammatik-Schema und Verbformen-Übung | Tabellen es/de Präsens, Tab Üben, D75 | ✅ |
| 2026-12-17 | [19-grammatik-tabellen](2026-12-17-19-grammatik-tabellen/ERGEBNIS.md) | Spanische Grammatik-Tabellen perfecto und indefinido | es-Pack 1.3.0 mit zwei neuen Tabellen | ✅ |
| 2026-12-17 | [20-grammatik-de-en](2026-12-17-20-grammatik-de-en/ERGEBNIS.md) | Grammatik-Tabellen de Perfekt, en Present | 2 Tabellen, de 1.3.0, en 1.2.0 | ✅ |
| 2026-12-17 | [21-release-v0-59-0](2026-12-17-21-release-v0-59-0/ERGEBNIS.md) | Release v0.59.0 | Tag gepusht, live, GitHub-Release mit SBOM | ✅ |
| 2026-12-17 | [22-multiple-choice](2026-12-17-22-multiple-choice/ERGEBNIS.md) | Übungsart Multiple Choice im Tab Üben | MC-Runde, D76, Tests + E2E grün | ✅ |
| 2026-12-17 | [23-luecken-uebung](2026-12-17-23-luecken-uebung/ERGEBNIS.md) | Lückentext-Übung im Tab Üben | Lückentext mit Beispielsatz, XP, E2E grün | ✅ |
| 2026-12-17 | [24-release-v0-61-0](2026-12-17-24-release-v0-61-0/ERGEBNIS.md) | Release v0.61.0 | v0.61.0 live, GitHub-Release mit SBOM | ✅ |
| 2026-12-17 | [25-install-knopf](2026-12-17-25-install-knopf/ERGEBNIS.md) | Install-Knopf bei installierter App verstecken | Start-Prüfung: Anzeigemodus + getInstalledRelatedApps (D78) | ✅ |
| 2026-12-17 | [26-release-v0-63-0](2026-12-17-26-release-v0-63-0/ERGEBNIS.md) | Release v0.63.0 | Tag gepusht, live, GitHub-Release mit SBOM | ✅ |
| 2026-12-19 | [02-hoeren-uebung](2026-12-19-02-hoeren-uebung/ERGEBNIS.md) | Übungsart Hören + Baustein getippte Runden | Hören-Runde im Tab Üben, D79, Checks grün | ✅ |
| 2026-12-19 | [03-optik-hoeren-luecke](2026-12-19-03-optik-hoeren-luecke/ERGEBNIS.md) | Optik Übungen, axe für Hören | Optik sauber, axe-Modul geteilt, Badge entfernt | ✅ |
| 2026-12-19 | [04-grammatik-tabellen](2026-12-19-04-grammatik-tabellen/ERGEBNIS.md) | Grammatiktabellen de Präteritum, en past simple | Zwei Tabellen à 10 Verben, Packs de/en angehoben | ✅ |
| 2026-12-19 | [06-vorlesen-tipptest](2026-12-19-06-vorlesen-tipptest/ERGEBNIS.md) | Vorlesen-Knopf im Tipp-Test | Anhören im Test, E2E + axe grün | ✅ |
| 2026-12-19 | [05-bekanntheit-plan](2026-12-19-05-bekanntheit-plan/ERGEBNIS.md) | Bekanntheit: Gemini-Tipps, Reach-Plan, R1 | ROADMAP Reach, Meta/OG, robots/sitemap, README heute/1.0 | ✅ |
| 2026-12-19 | [07-app-empfehlen](2026-12-19-07-app-empfehlen/ERGEBNIS.md) | App empfehlen (Reach R3) | Teilen-Knopf in About und Wochenrückblick | ✅ |
| 2026-12-19 | [08-packautor-anleitung](2026-12-19-08-packautor-anleitung/ERGEBNIS.md) | Pack-Gerüst new-pack und Autor-Anleitung | new-pack für 4 Arten, CONTRIBUTING-Anleitung, check grün | ✅ |
| 2026-12-19 | [09-todo-warnung](2026-12-19-09-todo-warnung/ERGEBNIS.md) | TODO-Warnung in validate-packs | findTodos warnt bei new-pack-Markern, Tests grün | ✅ |
| 2026-12-19 | [10-verbformen-notiz](2026-12-19-10-verbformen-notiz/ERGEBNIS.md) | Tabellen-Notiz bei Verbformen unter dem Zähler | Notiz in der Karte unter Frage x von 10 | ✅ |
| 2026-12-19 | [11-social-bild](2026-12-19-11-social-bild/ERGEBNIS.md) | Eigenes Social-Bild für Link-Vorschau | social.png 1200×630, shot --social, og:image umgestellt | ✅ |
| 2026-12-19 | [12-geteiltes-pack-e2e](2026-12-19-12-geteiltes-pack-e2e/ERGEBNIS.md) | E2E-Test geteiltes Sprach-Pack | e2e-split.mjs, 6 Fälle grün, Gegenprobe rot | ✅ |
| 2026-12-19 | [13-install-knopf-vamos](2026-12-19-13-install-knopf-vamos/ERGEBNIS.md) | Install-Knopf Android, Vamos-Export, e2e Pflicht | e2e Pflicht-Check, Export war schon live, Checkliste | ✅ |
| 2026-12-19 | [14-release-v0-75-0](2026-12-19-14-release-v0-75-0/ERGEBNIS.md) | Release v0.75.0 | Tag gepusht, live, GitHub-Release mit SBOM | ✅ |
| 2026-12-19 | [15-install-knopf-android-fix](2026-12-19-15-install-knopf-android-fix/ERGEBNIS.md) | Install-Knopf Android Fix | Bestätigte Installation schlägt beforeinstallprompt (D82) | 🟡 |
| 2026-12-19 | [16-release-v0-77-0](2026-12-19-16-release-v0-77-0/ERGEBNIS.md) | Release v0.77.0 | v0.77.0 live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [01-wischen-karten](2026-12-20-01-wischen-karten/ERGEBNIS.md) | Wischgesten und Randknöpfe für Karteikarten | 4 Gesten, Zähler, Hilfe, Rückgängig, Animation | ✅ |
| 2026-12-20 | [02-release-v0-79-1](2026-12-20-02-release-v0-79-1/ERGEBNIS.md) | Release v0.79.1 | v0.79.1 live, Screenshots auf 128 Farben | ✅ |
| 2026-12-20 | [03-install-translate](2026-12-20-03-install-translate/ERGEBNIS.md) | Install-Knopf, Sprachausgabe Android, Gesten-Knopf | hidden-Fix, TTS robuster, Translate verworfen | ✅ |
| 2026-12-20 | [04-humor](2026-12-20-04-humor/ERGEBNIS.md) | Humor: situative Sprüche und witzigere Texte | Serie, Revanche, Begrüßung; Texte mit Pointe | ✅ |
| 2026-12-20 | [05-release](2026-12-20-05-release/ERGEBNIS.md) | Release v0.81.0 | Tag, Deploy live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [06-reaktions-animationen](2026-12-20-06-reaktions-animationen/ERGEBNIS.md) | Kleine Reaktions-Animationen | Karte wackelt bei Fehler, Maskottchen hüpft bei Serie | ✅ |
| 2026-12-20 | [07-lernkarte-maskottchen](2026-12-20-07-lernkarte-maskottchen/ERGEBNIS.md) | Lernkarte mittig, Maskottchen mit Stimmung | Karte zentriert, Maskottchen strahlt/hängt durch (D86) | ✅ |
| 2026-12-20 | [08-fortschritt](2026-12-20-08-fortschritt/ERGEBNIS.md) | Fortschrittsansicht #/progress | Ziel, Serie, Kalender, schwere Wörter, Statistik; D87 | ✅ |
| 2026-12-20 | [09-verbformen](2026-12-20-09-verbformen/ERGEBNIS.md) | Verbformen: weitere Zeiten en/es/de | Present Perfect, Imperfecto, Futur I als Tabellen | ✅ |
| 2026-12-20 | [10-release-0-86-0](2026-12-20-10-release-0-86-0/ERGEBNIS.md) | Release v0.86.0 | Tag gepusht, Pages live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [11-e2e-browser](2026-12-20-11-e2e-browser/ERGEBNIS.md) | RTL-Smoke und Overflow-Prüfung im E2E | RTL im CI, Firefox/WebKit wartet auf Entscheidung | 🟡 |
| 2026-12-20 | [12-lernstart-kategorien](2026-12-20-12-lernstart-kategorien/ERGEBNIS.md) | Lernweg auf #/learn und vier neue Themen | Lernweg D88, 4 Themen de/en/es, Inhaltsregeln | ✅ |
| 2026-12-20 | [13-maskottchen-ton](2026-12-20-13-maskottchen-ton/ERGEBNIS.md) | Maskottchen frecher, neue Stimmungen | Texte neu, party/smug-Stimmung, D90 | ✅ |
| 2026-12-20 | [15-release-0-91-0](2026-12-20-15-release-0-91-0/ERGEBNIS.md) | Release v0.91.0 | Tag gepusht, Pages live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [14-franzoesisch-paket](2026-12-20-14-franzoesisch-paket/ERGEBNIS.md) | Französisch-Sprachpaket fr (A1) | fr 0.1.0: 146 Karten, 12 Themen, Präsens | ✅ |
| 2026-12-20 | [16-release-0-92-0](2026-12-20-16-release-0-92-0/ERGEBNIS.md) | Release v0.92.0 | v0.92.0 live, Pages + GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [17-release-changelog-link](2026-12-20-17-release-changelog-link/ERGEBNIS.md) | CHANGELOG-Links vor Release-Push prüfen | release-push bricht bei fehlenden Link-Zeilen ab | ✅ |
| 2026-12-20 | [18-franzoesisch-zahlen-zeiten](2026-12-20-18-franzoesisch-zahlen-zeiten/ERGEBNIS.md) | Französisch-Ausbau, Zahlen, Tageszeiten in allen Sprachen | fr ~438 Karten, Thema time in de/en/es/fr | ✅ |
| 2026-12-20 | [19-release-0-95-0](2026-12-20-19-release-0-95-0/ERGEBNIS.md) | Release v0.95.0 | live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [20-phase3-4-offen](2026-12-20-20-phase3-4-offen/ERGEBNIS.md) | Französisch B1/B2, Verbformen, Rückrichtung de | fr 0.3.0, de 1.8.0 tr.fr A1; Review offen | 🟡 |
| 2026-12-20 | [21-release-0-97-0](2026-12-20-21-release-0-97-0/ERGEBNIS.md) | Release v0.97.0 | live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [22-schimpfwoerter](2026-12-20-22-schimpfwoerter/ERGEBNIS.md) | Thema Schimpfwörter in es/en/de | swear-words, je 13 B1-Karten, Register in Übersetzung | ✅ |
| 2026-12-20 | [23-release-0-99-0](2026-12-20-23-release-0-99-0/ERGEBNIS.md) | Release v0.99.0 | v0.99.0 live, GitHub-Release mit SBOM | ✅ |
| 2026-12-20 | [24-antigravity-skills-konfiguration](2026-12-20-24-antigravity-skills-konfiguration/ERGEBNIS.md) | Antigravity-Konfiguration für Claude-Skills | .agents/skills.json + AGENTS.md/session-start angepasst | ✅ |
| 2026-12-20 | [25-de-pack-fr-a2](2026-12-20-25-de-pack-fr-a2/ERGEBNIS.md) | de-Pack: tr.fr für A2-Lernweg (235 Karten) | de 1.10.0, fr-Abdeckung 8 % → 16 %, check grün | ✅ |
| 2026-12-20 | [26-sprachpakete-korrekturen](2026-12-20-26-sprachpakete-korrekturen/ERGEBNIS.md) | Übersetzungsprüfung & Korrekturen (de/en/es/fr) | 12 Fehler + 13 Verbesserungen behoben, Patch-Bumps, check grün | ✅ |
| 2026-12-20 | [27-de-pack-fr-a2-themen](2026-12-20-27-de-pack-fr-a2-themen/ERGEBNIS.md) | de-Pack: tr.fr für A2-Themen & Funktionswörter (222 Karten) | de 1.11.0, fr-Abdeckung 16 % → 23 %, check grün | ✅ |
| 2026-12-20 | [28-token-hygiene](2026-12-20-28-token-hygiene/ERGEBNIS.md) | Token-Effizienz für Agenten verbessern | STATUS auf 3,8 KB gekürzt, AGENTS/session-end geschärft | ✅ |
| 2026-12-20 | [29-de-pack-fr-a2-adj-adv](2026-12-20-29-de-pack-fr-a2-adj-adv/ERGEBNIS.md) | de-Pack: tr.fr für A2 Adjektive & Adverbien (170 Karten) | de 1.12.0, fr-Abdeckung 23 % → 29 %, check grün | ✅ |
| 2026-12-20 | [30-de-pack-fr-a2-verbs](2026-12-20-30-de-pack-fr-a2-verbs/ERGEBNIS.md) | de-Pack: tr.fr für A2 Verben (149 Karten) | de 1.13.0, fr-Abdeckung 29 % → 35 %, check grün | ✅ |
| 2026-12-20 | [31-de-pack-fr-a2-nouns](2026-12-20-31-de-pack-fr-a2-nouns/ERGEBNIS.md) | de-Pack: tr.fr für A2 Nomen (205 Karten) | de 1.14.0, A2 100 %, fr 35 % → 41 %, check grün | ✅ |
| 2026-12-20 | [32-fr-pack-themen](2026-12-20-32-fr-pack-themen/ERGEBNIS.md) | fr-Pack: Themen toilet, interjections, conjunctions | fr 0.4.0 (+78 Karten, 22 Kategorien), check grün | ✅ |
| 2026-12-20 | [33-de-pack-fr-b1](2026-12-20-33-de-pack-fr-b1/ERGEBNIS.md) | de-Pack: tr.fr für B1 (250 Karten) | de 1.15.0, B1 100 %, fr 41 % → 50 %, check grün | ✅ |
| 2026-12-20 | [34-ideen-motivation](2026-12-20-34-ideen-motivation/ERGEBNIS.md) | Ideen für langfristige Lernmotivation dokumentieren | docs/IDEEN.md mit 15 priorisierten Ideen angelegt, check grün | ✅ |
| 2026-12-20 | [35-skills-modellwahl](2026-12-20-35-skills-modellwahl/ERGEBNIS.md) | Skills: Neon Medium + Helium-Delegation | 6 Skills + AGENTS.md nach Option 2 angepasst, check grün | ✅ |
| 2026-12-20 | [36-de-pack-fr-b2](2026-12-20-36-de-pack-fr-b2/ERGEBNIS.md) | de-Pack: tr.fr für B2 ergänzt | 232 B2-Karten übersetzt (B2 237/237), de 1.16.0, check grün | ✅ |
| 2026-12-20 | [37-de-pack-fr-c1](2026-12-20-37-de-pack-fr-c1/ERGEBNIS.md) | de-Pack: Französisch für C1 | 234 C1-Karten übersetzt, v1.17.0, 212,5 KB gzip | ✅ |
| 2026-12-20 | [38-de-pack-fr-c2](2026-12-20-38-de-pack-fr-c2/ERGEBNIS.md) | de-Pack: Französisch C2 | 237 C2-Karten übersetzt, de v1.18.0, 221,4 KB gzip | ✅ |
| 2026-12-20 | [39-ideen-roadmap](2026-12-20-39-ideen-roadmap/ERGEBNIS.md) | IDEEN in ROADMAP | 15 Ideen als Phase 6 in ROADMAP aufgenommen | ✅ |
| 2026-12-20 | [40-de-pack-fr-a1](2026-12-20-40-de-pack-fr-a1/ERGEBNIS.md) | de-Pack: fr für 773 A1-Karten | de 1.19.0, fr 100 % (236,6/250 KB gzip) | ✅ |
| 2026-12-20 | [41-alltagsthemen-quick-wins](2026-12-20-41-alltagsthemen-quick-wins/ERGEBNIS.md) | Schnelle Runde (Überraschungs-Mix) | Phase-6-Quick-Win #/quick + Tests + E2E | ✅ |
| 2026-12-20 | [42-sanfter-wiedereinstieg](2026-12-20-42-sanfter-wiedereinstieg/ERGEBNIS.md) | Sanfter Wiedereinstieg nach Pause | Comeback-Logik, UI, Tests, E2E und D93 fertig | ✅ |
| 2026-12-20 | [43-problemwoerter-knacken](2026-12-20-43-problemwoerter-knacken/ERGEBNIS.md) | Problemwörter knacken (5er-Runde) | D94 #/hard-Runde, 357/357 Tests & E2E grün | ✅ |
| 2026-12-20 | [44-eigene-merkhilfe](2026-12-20-44-eigene-merkhilfe/ERGEBNIS.md) | Eigene Merkhilfe pro Karte | notes-Store, Backup, Kartenrückseite, 360 Tests grün | ✅ |
| 2026-12-20 | [45-wochenziel-und-intensitaet](2026-12-20-45-wochenziel-und-intensitaet/ERGEBNIS.md) | Wochenziel & Tagesintensität | Optionales Wochenziel (3–6 Tage) + Intensität 5/15/30 (D96) | ✅ |
| 2026-12-20 | [46-satzbauer-wortkacheln](2026-12-20-46-satzbauer-wortkacheln/ERGEBNIS.md) | Satzbauer (Wortkacheln) | Übung, Tests, E2E + D97; 367 Tests grün | ✅ |
| 2026-12-20 | [47-paare-zuordnen](2026-12-20-47-paare-zuordnen/ERGEBNIS.md) | Paare zuordnen (Matching pairs) | Übung, Bestzeit, Tests und E2E grün | ✅ |
| 2026-12-20 | [49-release-skill-fix](2026-12-20-49-release-skill-fix/ERGEBNIS.md) | Release-Skill & git-commit-Problem reparieren | ENOSPC behoben, cdp.mjs & release-push.mjs gehärtet | ✅ |
| 2026-12-20 | [50-release](2026-12-20-50-release/ERGEBNIS.md) | App-Release v0.113.0 | v0.113.0 live (Deploy + Release + SBOM) | ✅ |
| 2026-12-20 | [51-kontextwechsel-box3](2026-12-20-51-kontextwechsel-box3/ERGEBNIS.md) | Kontextwechsel ab Leitner-Box 3 | D99 umgesetzt, 381/381 Tests, Shell 110,0 KB | ✅ |
