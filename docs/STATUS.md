# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-04-review-architektur](sessions/2026-12-15-04-review-architektur/ERGEBNIS.md) · Phase 1 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 0 fertig. Phase 1: `package.json` + Lockfile (ohne Abhängigkeiten), `npm run dev`, `npm run sbom`.
- ARCHITECTURE draft 0.3: alle Review-Befunde eingearbeitet (`docs/REVIEW.md` abgehakt); D19 Root-URL ohne Server,
  D20 Deploy nur bei Tags `v*`, D21 SBOM (CycloneDX 1.6, deterministisch, `_site/sbom.cdx.json`).
- Scripts: 7 Agent-Helfer, 2 Build-Scripts (dev-server, sbom), `lib/` mit 15 Tests. Katalog: `scripts/INDEX.md`.
- Noch kein App-Code (`src/` hat nur `icons/logo.svg`).

## Nächste Aufgaben
1. `scripts/build/build.mjs` (src/ → `_site/`, deterministisch, `VERSION` + Precache-Liste mit SHA-256 in `sw.js`,
   SBOM mit `--root _site`) + `scripts/build/check-size.mjs` (Budgets §15); `build` und `size` in `package.json`, `check` erweitern
2. Biome (Lint + Format, Verbot von `innerHTML` & Co.) als erste Dev-Abhängigkeit, `lint` in `npm run check`
3. `.github/workflows/ci.yml` + `.github/dependabot.yml` (Actions per SHA, minimale `permissions`, `npm ci --ignore-scripts`)
4. `.github/workflows/pages.yml` – Deploy nur bei Tags `v*` (D20), erst nach der Repo-Umbenennung (D19)
5. Phase 2 beginnen: Schemas für v0.1 (Header, language, category, design nur Tokens, ui, Registry mit `assets[]`),
   Antwort-Alternativen als Listen (§5.2, D17); Validator: gemeinsamer ID-Raum Sprache+Addon, Kontrast inkl. 3:1

## Wartet auf den Maintainer
- **Repo-Umbenennung** zu `free-language-learning-app.github.io` (D19) – vor dem ersten Deploy; danach `repository.url` in `package.json`
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection
- Q1, Q3–Q6 in ARCHITECTURE §19: Kurzname „Language App“, Inhaltslizenz + Allowlist, Inhalte aus ¡Vamos!/Cheerio!,
  keine Statistik, Maintainer-Handle für CODEOWNERS
- Repo-Kurzbeschreibung + Topics (Text in ERGEBNIS der Session 01, „Hinweise“)
- Commit von Session 04 (Vorschlag im Bericht)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner aufrufen. Git nutzt SHA-1 (normales `actions/checkout`).
- npm-Scripts erst eintragen, wenn das Script existiert. Dev-Server-Tests: `--port 8765 &`, curl `--path-as-is`, dann `pkill -f`.
- Build-Ausgaben ohne Zeitstempel (§5.6); ein Datum nur aus `SOURCE_DATE_EPOCH`/Commit-Zeit wie in `sbom.mjs`.
