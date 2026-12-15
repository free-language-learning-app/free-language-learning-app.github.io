# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-03-review-kommentar](sessions/2026-12-15-03-review-kommentar/ERGEBNIS.md) · Phase 1 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 0 fertig. Phase 1: `package.json` + Lockfile (ohne Abhängigkeiten), `npm run dev` (Dev-Server, 127.0.0.1:8080).
- ARCHITECTURE draft 0.2: externer Review eingearbeitet (Design per `adoptedStyleSheets`, Assets als Dateien,
  Trusted-Types-Guard, `minApp`-Regel für Pack-Updates, Antwort-Alternativen als Listen; D15–D18).
- ROADMAP neu geordnet (D18): Phase 2 = erste lernbare Version v0.1 auf Pages, Phase 3 v0.2, Phase 4 v0.3, Phase 5 = 1.0.
- Scripts: 7 Agent-Helfer, 1 Build-Script, `lib/` mit 11 Tests. Katalog: `scripts/INDEX.md`.
- Noch kein App-Code (`src/` hat nur `icons/logo.svg`).

## Nächste Aufgaben
1. `scripts/build/build.mjs` (src/ → `_site/`, Versions-Hash in `sw.js`) + `scripts/build/check-size.mjs` (Budgets §15);
   danach `build` und `size` in `package.json` eintragen und `check` erweitern
2. Biome (Lint + Format, Verbot von `innerHTML` & Co.) als erste Dev-Abhängigkeit, `lint` in `npm run check`
3. `.github/workflows/ci.yml` + `.github/dependabot.yml` (Actions per SHA, minimale `permissions`, `npm ci --ignore-scripts`)
4. `.github/workflows/pages.yml` – erst nach der Repo-Umbenennung (Q2)
5. Phase 2 beginnen: Schemas für v0.1 (Header, language, category, design nur Tokens, ui, Registry mit `assets[]`),
   Antwort-Alternativen als Listen (§5.2, D17)

## Wartet auf den Maintainer
- **Q2 Repo-Umbenennung** zu `free-language-learning-app.github.io` – vor dem ersten Pages-Deploy (Manifest-`id`, SW-Scope)
- Q1, Q3–Q6 in ARCHITECTURE §19: Kurzname „Language App“, Inhaltslizenz + Allowlist (CC-BY-SA-4.0, CC-BY-4.0, CC0-1.0),
  Inhalte aus ¡Vamos!/Cheerio!, keine Statistik, Maintainer-Handle für CODEOWNERS
- Repo-Kurzbeschreibung + Topics setzen (Text in ERGEBNIS der Session 01, „Hinweise“)
- Repo-Einstellungen: Pages über Actions, Secret Scanning + Push Protection, Private Vulnerability Reporting
- Commit der Sessions 02 und 03 (Vorschlag im Bericht)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner aufrufen. Git nutzt SHA-1 (normales `actions/checkout`).
- npm-Scripts erst eintragen, wenn das Script existiert. Dev-Server-Tests: `--port 8765 &`, curl `--path-as-is`, dann `pkill -f`.
- Phasen seit Session 03 neu nummeriert; ältere Session-Dokus nennen alte Nummern.
