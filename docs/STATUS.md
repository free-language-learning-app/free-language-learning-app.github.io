# Status – Einstieg für jede Session

Stand: 2026-12-20 · Letzte Session: [2026-12-20-50-release](../tmp/agents/sessions/2026-12-20-50-release/ERGEBNIS.md) · **v0.113.0 live** · Phase 3/4/6 laufen
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, ≤ 4 KB). „weiter“ = erste Aufgabe unten.

## Wo wir stehen

- **CI & Releases:** `check` + `e2e` Pflicht auf `main`. **v0.113.0 live** (`c839a9b`, `deploy run 50688245110`, GitHub Release + `sbom.cdx.json`). 375/375 Tests grün, 8/8 Packs gültig, App-Shell 108,7/150,0 KB gzip.
- **Release-Fix (`49`):** `ENOSPC`-Ursache behoben (2,7 GB geleakte `tmp/chrome-profile-*` + verwaiste Prozesse bereinigt); `cdp.mjs`, `release-push.mjs` und `release`-Skill gehärtet.
- **App (Phase 1/2/4 fertig; Phase 6 Prio 1 komplett, Prio 2 Punkt 1 fertig):** Shell, SW, PWA, IndexedDB (`DB_VERSION = 2`), Backup, Gamification, `#/progress`, Übungen (Verbformen, MC, Lückentext, Hören, Satzbauer D97, Paare zuordnen D98, `#/quick` D92), Wiedereinstieg (D93), `#/hard` (D94), Merkhilfe (D95), Wochenziel & Intensität (D96).
- **Packs:** `ui/en` + `ui/de` **1.47.0** · `designs/default` 1.3.0, `designs/es` 1.5.0 · `es` 1.7.1, `en` 1.7.1, `de` 1.19.0 (`fr` **100 %**, 236,6/250,0 KB gzip), `fr` 0.4.0 (~626 Karten). Alle Packs direkt editierbar (D89).

## Nächste Aufgaben

1. **Phase 6 Priority 2:** **Kontextwechsel ab Leitner-Box 3** (Box 0–1 Einzelwörter, ab Box 3 Beispielsatz als Lückentext oder Hören).
2. **Phase 6 Priority 2:** „Aha“-Karten (optionale Pack-Felder `mnemonic`, `falseFriend`, `note`) + Rollout in Sprachpaketen.
3. Weitere Alltagsthemen (`docs/ROADMAP.md` Phase 4) · Phase 5: Firefox/WebKit-E2E, Lighthouse ≥ 95.

## Wartet auf den Maintainer

- **Speicherplatz:** SSD war zuletzt bei **434/460 GB (2,8 GB frei)** – bitte außerhalb des Repos Platz schaffen.
- **Android-Prüfung & Reviews (`v0.95.0`–`v0.113.0`):** `v0.113.0` (inkl. Satzbauer D97, Paare zuordnen D98), `fr` 0.4.0 + `de` 1.19.0 (`tr.fr`), neue Themen, Lernweg, D85–D98; Muttersprachler-Review für `fr`, `es`, `en` offen.
- **Entscheidung & Repo-Hygiene:** Playwright als Dev-Dep (Firefox/WebKit-E2E)? Reach R2 (Topics, Starter-Issues, Labels, Search Console, `social.png`, CodeQL Default off, Scorecard).

## Hinweise

- **Tools & Format:** Biome (`npm run format`, nie Prettier); Markdown-Leerzeilen (MD022/MD032); Lizenzkopf (`license-header.mjs --fix`).
- **Tests & E2E:** `npm run check` vor „fertig“; `node --test` ohne Ordner. Vor E2E `npm run build`. `e2e-backup.mjs` hat einen Timing-Flake bei `our own progress stays`.
- **Releases & Packs:** Push nur via `node scripts/agent/release-push.mjs`. `feat:`-Prep-Commits heben `package.json` per Hook – beim Release gegen `CHANGELOG.md` abgleichen. `de`-Budget: 236,6/250,0 KB gzip.
- **Doku:** `ARCHITECTURE.md` nie ganz lesen (`md-section.mjs`), nächste D-Nummer per `grep -o "^| D[0-9]*" docs/ARCHITECTURE.md | tail -1` (zuletzt D98). `scripts/INDEX.md` per `grep` durchsuchen.
