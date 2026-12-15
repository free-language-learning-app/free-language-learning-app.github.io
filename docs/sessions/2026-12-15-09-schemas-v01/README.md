# Session 2026-12-15-09-schemas-v01 – Schemas für v0.1

**Auftrag:** JSON-Schemas (2020-12, in YAML) für v0.1: gemeinsamer Header, language, category, addon, design (nur Tokens), ui, Registry mit `assets[]`; Alternativen als Listen (D17).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (erster Teil)

## Umfang
- Drin: `schemas/*.schema.yaml`, Dev-Abhängigkeiten `yaml` + `ajv` (+ `ajv-formats`) laut §3, Tests: Schemas kompilieren, Beispiele aus §5 gültig, typische Fehler abgelehnt.
- Nicht drin: `validate-packs.mjs` mit semantischen Prüfungen (ID-Raum Sprache+Addon, Kontrast, Platzhalter, `/`-Warnung) – nächste Session.

## Plan
1. Dev-Abhängigkeiten installieren (exakt gepinnt)
2. Schemas schreiben, `lib/schemas.mjs` (laden + ajv kompilieren)
3. Tests mit den Beispielen aus ARCHITECTURE §5
4. `npm run check`, dann Skill `session-end`
