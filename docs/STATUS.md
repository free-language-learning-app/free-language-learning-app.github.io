# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-01-fundament](sessions/2026-12-15-01-fundament/ERGEBNIS.md) · Phase 0 ✅ → Phase 1
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Architektur, Roadmap, AGENTS.md + 6 Skills, Session-Doku, README (en/de), Logo sind fertig. Es gibt noch keinen App-Code.
- Scripts: 7 Agent-Helfer + `lib/` mit 8 Tests (`node --test`). Katalog: `scripts/INDEX.md`.
- Noch nichts committet (Maintainer entscheidet).

## Nächste Aufgaben
1. `package.json` (type module, engines ≥ 22, Scripts dev/test/check/build/size) + `scripts/build/dev-server.mjs` (ohne Abhängigkeiten, Netz zuerst)
2. `scripts/build/build.mjs` (src/ → `_site/`, Versions-Hash in sw.js) + `scripts/build/check-size.mjs` (Budgets §15)
3. Biome (Lint + Format, Verbot von `innerHTML` & Co.) und `npm run check`
4. `.github/workflows/ci.yml` + `pages.yml` (Actions per SHA, minimale `permissions`)
5. Security: `dependabot.yml`, `codeql.yml`, `security.yml` (npm audit + OSV → Issue), `scorecard.yml`
6. `CODEOWNERS`, Issue-/PR-Vorlagen, `CODE_OF_CONDUCT.md`

## Wartet auf den Maintainer
- Q1–Q6 in ARCHITECTURE §19: Kurzname unter dem Icon (Vorschlag „Language App“), Repo-Umbenennung zu `free-language-learning-app.github.io`
  (sonst URL `…github.io/github.io/`), Inhaltslizenz (Vorschlag CC BY-SA 4.0), Inhalte aus ¡Vamos!/Cheerio!,
  keine Statistik, Maintainer-Handle für CODEOWNERS
- Repo-Kurzbeschreibung + Topics setzen (Text in der letzten ERGEBNIS.md, „Hinweise“)
- Repo-Einstellungen: Pages über Actions, Secret Scanning + Push Protection, Private Vulnerability Reporting

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `node --test` ohne Ordner aufrufen. Git nutzt SHA-1 (normales `actions/checkout`).
