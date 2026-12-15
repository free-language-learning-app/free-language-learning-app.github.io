# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-09-schemas-v01](sessions/2026-12-15-09-schemas-v01/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen, Maintainer). `check` = Lint + Tests + Build (SBOM + Budgets §15).
- Phase 2 begonnen: `schemas/` hat 7 YAML-Schemas (defs, language, addon, category, design, ui, registry);
  `scripts/build/schemas.mjs` lädt sie mit ajv 2020 (D24). Fixtures = Beispiele aus ARCHITECTURE §5.
- Dev-Abhängigkeiten: Biome 2.6.11, `yaml` 2.9.1, `ajv` 8.20.0 (exakt gepinnt). Kein `ajv-formats` (D24).
- CI: `ci.yml` (PR + Push main), `pages.yml` nur Tags `v*`, Dependabot. Workflow-Regeln §12 als Test.
- 39 Tests. Noch kein App-Code (`src/` hat nur `icons/logo.svg`); `src/sw.js` braucht die Marker-Zeilen (D22).

## Nächste Aufgaben
1. `scripts/build/validate-packs.mjs` + `npm run validate`: Schemas via `schemas.mjs`, dann semantisch (pure in `lib/`):
   Karten-Ids eindeutig im Pack, Kategorie-Dateien = `categories[]`, Addon-Id beginnt mit `<extends>-` und ≠ Sprach-Id,
   Kontrast 4.5:1/3:1 (§5.4), Platzhalter/Keys gegen `ui/en`, `/`-Warnung in `term`/`tr`, Mascot via `lib/svg.mjs`, Größen
2. Erste Packs: `ui/en`, `designs/default` (Logo-Farben), kleines `languages/es` (Inhalt hängt an Q4)
3. Release-Ablauf: SBOM an den GitHub-Release hängen (§17) – mit Skill `release` klären
4. Trivy in CI: Scan von Abhängigkeiten, Secrets und Konfiguration (Workflows) bzw. der SBOM (`sbom.cdx.json`);
   Action per SHA gepinnt, `permissions` minimal (§12), Ergebnis nur als Check, kein Upload an Dritte ohne Absprache

## Wartet auf den Maintainer
- **Org-Einstellung:** Mitglieder dürfen keine Pages-Seiten anlegen (gleicher Origin, §12)
- Repo-Einstellungen: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection,
  Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check` aus `ci.yml`)
- Q1, Q3–Q6 in ARCHITECTURE §19. **Q3 (Lizenz-Allowlist) steckt jetzt im Schema** (`defs.schema.yaml` → `license`)
- Repo-Kurzbeschreibung + Topics (Text in ERGEBNIS der Session 01, „Hinweise“)

## Hinweise
- Start immer mit `node scripts/agent/context.mjs`. Vor jedem neuen Script: `scripts/INDEX.md`.
- ARCHITECTURE nur abschnittsweise: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.
- `npm run check` vor „fertig“; `node --test` ohne Ordner aufrufen. `npm run format` repariert JS/JSON/YAML.
- Biome formatiert YAML (nicht `test/fixtures/packs`). Regex in Flow-Maps quoten. Ob `packs/` formatiert wird: offen.
- Dev-Server-Tests: `--port 8765 &`, curl `--path-as-is`, dann `pkill -f`. Build-Ausgaben ohne Zeitstempel (§5.6).
