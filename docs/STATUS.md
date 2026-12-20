# Status – Einstieg für jede Session

Stand: 2026-12-20 · Letzte Session: [2026-12-20-45-wochenziel-und-intensitaet](../tmp/agents/sessions/2026-12-20-45-wochenziel-und-intensitaet/ERGEBNIS.md) · v0.99.0 live (Pages + Release mit SBOM) · Phase 3/4/6 laufen
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, ≤ 4 KB, kurze Stichpunkte – keine langen Absätze). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen

- **CI & Releases:** `check` (Lint, Tests, Validate, Build, Budgets) + `e2e` (Smoke, axe hell/dunkel, Overflow, `--rtl`) sind Pflicht-Checks auf `main`. `v0.99.0` ist live (Tags `v0.36.1`, `v0.42.0` nur lokal). 362/362 Tests grün, App-Shell 101,3/150,0 KB gzip.
- **App (Phase 1, 2, 4 im Wesentlichen fertig; Phase 6 Priority 1 komplett):** Shell, Offline/SW (`flla-packs`, Auto-Update), PWA, IndexedDB (`DB_VERSION = 2`, Store `notes`) + JSON-/Legacy-Backup, Gamification, `#/progress`, Themenwahl & Lernweg, Übungen (Verbformen, MC, Lückentext, Hören, `#/quick` D92), Wiedereinstieg (D93), `#/hard` (D94), eigene Merkhilfe (D95), **Wochenziel & Tagesintensität** (D96). Details: `docs/ARCHITECTURE.md` (zuletzt D96).
- **Packs:** `ui/en` + `ui/de` **1.45.0** · `designs/default` 1.3.0, `designs/es` 1.5.0 · `es` 1.7.1, `en` 1.7.1, `de` 1.19.0 (`en` 83 %, `es` 34 %, `fr` **100 %** über A1–C2, 236,6/250,0 KB gzip), `fr` 0.4.0 (~626 Karten, 22 Kategorien, A1–B2). Alle Packs direkt editierbar (D89).
- **Roadmap & Agent-Setup:** Phase-6-Priority-1 (alle 5 Quick Wins) ist komplett. Nächste Stufe: Phase-6-Priority-2 (Expansion). Antigravity-Skills nutzen `Gemini Neon (Medium)` / `Gemini Helium (Medium)`.

## Nächste Aufgaben

1. **Phase 6 Priority 2:** Satzbauer (Wortkacheln) & Paare zuordnen (`example`-Satz aus gemischten Kacheln, 5–6 Wortpaare) – nutzt bestehende Karten.
2. **Phase 6 Priority 2:** Kontextwechsel ab Leitner-Box 3 (Box 0–1 Einzelwörter, ab Box 3 Beispielsatz als Lückentext oder Hören).
3. **Phase 6 Priority 2:** „Aha“-Karten (optionale Pack-Felder `mnemonic`, `falseFriend`, `note`) + Rollout in Sprachpaketen.
4. Weitere Alltagsthemen (Vorschläge in `docs/ROADMAP.md` Phase 4) · Phase 5: Firefox/WebKit-E2E (nach Playwright-Entscheidung), Lighthouse ≥ 95.

## Wartet auf den Maintainer

- **Android-Prüfung & Reviews (`v0.95.0`–`v0.99.0`):** `v0.99.0` (Schimpfwörter es/en/de), `fr` 0.4.0 + Kurs „Deutsch aus Französisch“ (`de` 1.19.0, 100 % `tr.fr`), neue Themen (Hausarbeit, Smalltalk, Familienkonflikt, Dating, Zeit), Lernweg, Reaktionen/Fortschritt/frecherer Ton (D85–D91). Muttersprachler-Review für `fr`, `es`, `en` offen.
- **Entscheidung:** Playwright als Dev-Abhängigkeit für optionalen Firefox/WebKit-E2E-Job ok?
- **Reach R2 & Repo-Hygiene:** Repo-Beschreibung/Topics, `good first issue` + 3–5 Starter-Issues, Labels (`bug`, `idea`, `packs`), Search Console/Bing, `social.png`-Vorschau prüfen, CodeQL „Default setup“ aus, optional Scorecard CII-Best-Practices & iOS-Safari-Check.

## Hinweise

- **Tools & Format:** Formatter = Biome (`npm run format`, nie Prettier); Markdown: Leerzeilen um Überschriften/Listen (MD022/MD032); neue `src/`-Dateien brauchen Lizenzkopf (`node scripts/agent/license-header.mjs --fix`).
- **Tests & E2E:** `npm run check` vor „fertig“; `node --test` ohne Ordner. Vor E2E immer `npm run build`; passende E2E-Skripte per `grep` in `scripts/INDEX.md` suchen (`e2e-smoke.mjs`, `e2e-sw.mjs`, `e2e-swipe.mjs`, `e2e-speech.mjs`, …). `e2e-backup.mjs` hat einen bekannten Timing-Flake bei `our own progress stays`.
- **Releases & Packs:** Push nur via `node scripts/agent/release-push.mjs` (CHANGELOG-Links vorab mitziehen). Pack-Änderung: `npm run validate -- --base main`, `version` heben, IDs stabil (`retired`). Budget `de`: 236,6/250,0 KB gzip (13,4 KB Reserve → D54-Split im Blick).
- **Doku:** `ARCHITECTURE.md` nie ganz lesen (`md-section.mjs`), nächste D-Nummer per `grep -o "^| D[0-9]*" docs/ARCHITECTURE.md | tail -1` (zuletzt D96). `scripts/INDEX.md` per `grep` durchsuchen.
