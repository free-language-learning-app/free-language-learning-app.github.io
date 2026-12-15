# Status – Einstieg für jede Session

Stand: 2026-12-15 · Letzte Session: [2026-12-15-11-erste-packs](sessions/2026-12-15-11-erste-packs/ERGEBNIS.md) · Phase 2 (läuft)
Diese Datei wird am Ende jeder Session **ersetzt** (≤ 40 Zeilen, Skill `session-end`). „weiter“ = erste offene Aufgabe unten.

## Wo wir stehen
- Phase 1 fertig (außer Repo-/Org-Einstellungen, Maintainer). `check` = Lint + Tests + Validate + Build (SBOM + Budgets §15).
- Phase 2 begonnen: `schemas/` hat 7 YAML-Schemas (defs, language, addon, category, design, ui, registry);
  `scripts/build/schemas.mjs` lädt sie mit ajv 2020 (D24). Fixtures = Beispiele aus ARCHITECTURE §5.
- Dev-Abhängigkeiten: Biome 2.6.11, `yaml` 2.9.1, `ajv` 8.20.0 (exakt gepinnt). Kein `ajv-formats` (D24).
- CI: `ci.yml` (PR + Push main), `pages.yml` nur Tags `v*`, Dependabot. Workflow-Regeln §12 als Test.
- `npm run validate` (`validate-packs.mjs` + pure `lib/packs.mjs`): Schema + semantisch (Ids, Kategorie-Dateien,
  Addon/extends, Kontrast §5.4, Platzhalter gegen `ui/en`, `/`-Warnung, Mascot-SVG, Größen). Basis-Branch-Diff fehlt.
- Erste Packs: `ui/en` (Referenz, 82 Schlüssel), `ui/de` (vollständig), `designs/default` (Logo-Farben, ohne Maskottchen).
- 51 Tests. Noch kein App-Code (`src/` hat nur `icons/logo.svg`); `src/sw.js` braucht die Marker-Zeilen (D22).

## Nächste Aufgaben
1. Release-Ablauf: SBOM an den GitHub-Release hängen (§17) – mit Skill `release` klären
2. Trivy in CI: Scan von Abhängigkeiten, Secrets und Konfiguration (Workflows) bzw. der SBOM (`sbom.cdx.json`);
   Action per SHA gepinnt, `permissions` minimal (§12), Ergebnis nur als Check, kein Upload an Dritte ohne Absprache
3. validate-packs gegen Basis-Branch (PRs): entfernte Karten-Ids nur mit `retired`, geänderter Pack hebt `version`
4. validate-packs: UI-Abdeckung je Locale gegen `en` melden (Warnung, §5.5)
5. Kleines `languages/es` – erst wenn Q4 entschieden ist (sonst eigener Inhalt, mit Maintainer klären)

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
- Biome formatiert YAML (nicht `test/fixtures/packs`). Regex in Flow-Maps quoten. `packs/` wird formatiert: nach Edits `npx biome check --write packs`, lange Flow-Maps als Block.
- Dev-Server-Tests: `--port 8765 &`, curl `--path-as-is`, dann `pkill -f`. Build-Ausgaben ohne Zeitstempel (§5.6).
