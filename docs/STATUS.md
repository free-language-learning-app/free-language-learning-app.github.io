# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-06-biome-lint](sessions/2026-12-15-06-biome-lint/ERGEBNIS.md) · Phase 1 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Repo heißt jetzt `free-language-learning-app/free-language-learning-app.github.io`; Pages-URL laut API: Wurzel.
- Phase 0 fertig. Phase 1: `npm run dev`, `sbom`, `build`, `size`, `lint`, `format`;
  `check` = Lint + Tests + Build (inkl. SBOM + Budgets §15). D22: sw.js-Stempel über Marker-Zeilen `// @build:…`.
- Biome 2.6.11 (erste Dev-Abhängigkeit, exakt gepinnt); Sink-Verbot als GritQL-Plugin `scripts/lint/no-dom-sinks.grit` (D23).
- ARCHITECTURE draft 0.3 (D19 Root-URL, D20 Deploy nur Tags `v*`, D21 SBOM, D22, D23); hat jetzt ein Inhaltsverzeichnis.
- Scripts: 7 Agent-Helfer, 4 Build-Scripts, 1 Lint-Plugin, `lib/`; 23 Tests. Katalog: `scripts/INDEX.md`.
- Noch kein App-Code (`src/` hat nur `icons/logo.svg`). Ein künftiges `src/sw.js` braucht die zwei Marker-Zeilen (D22).

## Nächste Aufgaben
1. `.github/workflows/ci.yml` + `.github/dependabot.yml` (Actions per SHA, minimale `permissions`, `npm ci --ignore-scripts`,
   dann `npm run check`; Dependabot für npm + github-actions)
2. `.github/workflows/pages.yml` – Deploy nur bei Tags `v*` (D20); Repo ist umbenannt, Pages-URL = Wurzel (D19)
3. Phase 2 beginnen: Schemas für v0.1 (Header, language, category, design nur Tokens, ui, Registry mit `assets[]`),
   Antwort-Alternativen als Listen (§5.2, D17); Validator: gemeinsamer ID-Raum Sprache+Addon, Kontrast inkl. 3:1

## Wartet auf den Maintainer
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection
- Q1, Q3–Q6 in ARCHITECTURE §19: Kurzname „Language App“, Inhaltslizenz + Allowlist, Inhalte aus ¡Vamos!/Cheerio!,
  keine Statistik, Maintainer-Handle für CODEOWNERS
- Repo-Kurzbeschreibung + Topics (Text in ERGEBNIS der Session 01, „Hinweise“)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner aufrufen. Git nutzt SHA-1 (normales `actions/checkout`).
- `npm run format` repariert Format + Imports (nur JS/JSON; Markdown ist bewusst ausgeschlossen, D23).
- Dev-Server-Tests: `--port 8765 &`, curl `--path-as-is`, dann `pkill -f`. Build-Ausgaben ohne Zeitstempel (§5.6).
