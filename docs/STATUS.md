# Status – Einstieg für jede Session

Stand: 2026-12-20 · Letzte Session: [2026-12-20-37-de-pack-fr-c1](../tmp/agents/sessions/2026-12-20-37-de-pack-fr-c1/ERGEBNIS.md) · v0.99.0 live (Pages + Release mit SBOM) · Phase 3/4 laufen
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, ≤ 4 KB, kurze Stichpunkte – keine langen Absätze). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen

- **CI & Releases:** `check` (Lint, Tests, Validate, Build, Budgets) + `e2e` (Smoke, axe hell/dunkel, Overflow, `--rtl`) sind Pflicht-Checks auf `main`. `v0.99.0` ist live (Tags `v0.36.1`, `v0.42.0` nur lokal). `core/` ~94 % Zeilenabdeckung.
- **App (Phase 1, 2, 4 im Wesentlichen fertig):** Shell, Offline/SW (`flla-packs`, Auto-Update), Installierbar (PWA), IndexedDB + JSON-/Legacy-Backup, Gamification (Serie, XP, Tagesziel, Ränge, Abzeichen, Sticker, Feiern, Ruhemodus, Töne, Sprachausgabe), Fortschritt `#/progress`, Themenwahl & Lernweg, Übungen (Verbformen, Multiple Choice, Lückentext, Hören). Details: `docs/ARCHITECTURE.md` (zuletzt D91) und `docs/ROADMAP.md`.
- **Packs:** `ui/en` + `ui/de` 1.40.0 · `designs/default` 1.3.0, `designs/es` 1.5.0 · `es` 1.7.1, `en` 1.7.1, `de` 1.17.0 (`tr.fr` 66 %, 1939/2949; A2/B1/B2/C1 100 %, 212,5/250,0 KB gzip), `fr` 0.4.0 (~626 Karten, 22 Kategorien, A1–B2). Alle Packs direkt editierbar (D89).
- **Ideensammlung & Agent-Setup:** `docs/IDEEN.md` (15 priorisierte Motivations-Ideen); alle 6 Skills + `AGENTS.md` nutzen in Antigravity `Gemini Neon (Medium)` für wichtige Aufgaben und delegieren Routine an `Gemini Helium (Medium)`.

## Nächste Aufgaben

1. Französisch: `tr.fr` im `de`-Pack ab C2 (`node scripts/build/card-translations.mjs --pack de --lang fr --list --levels C2 --out tmp/de-fr-c2.tsv`; 237 Karten, danach A1-Wortlisten: 773). `de` 212,5/250,0 KB gzip (~37,5 KB Reserve, Split nach D54 im Blick).
2. Weitere Alltagsthemen (Vorschläge in `docs/ROADMAP.md` Phase 4); danach optionales Kartenfeld „Falsche Freunde / Eselsbrücke“.
3. Phase 5: Firefox/WebKit-E2E (nach Entscheidung Playwright), dann Lighthouse ≥ 95 · CI-Nachschau Pack-PR-Bericht beim ersten echten Pack-PR (Maintainer: „später“).

## Wartet auf den Maintainer

- **Ideen-Auswahl:** `docs/IDEEN.md` sichten und gewünschte Punkte in `docs/ROADMAP.md` übernehmen.
- **Android-Prüfung & Reviews (`v0.95.0`–`v0.99.0`):** `v0.99.0` (Schimpfwörter es/en/de), `fr` 0.4.0 + Kurs „Deutsch aus Französisch“, neue Themen (Hausarbeit, Smalltalk, Familienkonflikt, Dating, Zeit), Lernweg, Reaktionen/Fortschritt/frecherer Ton (D85–D91). Muttersprachler-Review für `fr`, `es`, `en` offen.
- **Entscheidung:** Playwright als Dev-Abhängigkeit für optionalen Firefox/WebKit-E2E-Job ok?
- **Reach R2 & Repo-Hygiene:** Repo-Beschreibung/Topics, `good first issue` + 3–5 Starter-Issues, Labels (`bug`, `idea`, `packs`), Search Console/Bing, `social.png`-Vorschau prüfen, CodeQL „Default setup“ aus, optional Scorecard CII-Best-Practices & iOS-Safari-Check.

## Hinweise

- **Tools & Format:** Formatter = Biome (`npm run format`, nie Prettier); Markdown: Leerzeilen um Überschriften/Listen (MD022/MD032); neue `src/`-Dateien brauchen Lizenzkopf (`node scripts/agent/license-header.mjs --fix`).
- **Tests & E2E:** `npm run check` vor „fertig“; `node --test` ohne Ordner. Vor E2E immer `npm run build`; passende E2E-Skripte per `grep` in `scripts/INDEX.md` suchen (`e2e-smoke.mjs`, `e2e-sw.mjs`, `e2e-swipe.mjs`, `e2e-speech.mjs`, …). Unter Linux/WSL zuerst `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)`.
- **Releases & Packs:** Push nur via `node scripts/agent/release-push.mjs` (CHANGELOG-Links unten vorab mitziehen). Pack-Änderung: `npm run validate -- --base main`, `version` heben, IDs stabil (`retired`).
- **Doku:** `ARCHITECTURE.md` nie ganz lesen (`md-section.mjs`), nächste D-Nummer per `grep -o "^| D[0-9]*" docs/ARCHITECTURE.md | tail -1` (zuletzt D91). `scripts/INDEX.md` per `grep` durchsuchen.
