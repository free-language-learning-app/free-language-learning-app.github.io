# Session 2026-12-20-31-de-pack-fr-a2-nouns – de-Pack: tr.fr für A2 Nomen

**Auftrag:** Französische Übersetzungen (`tr.fr`) für die letzte offene A2-Kategorie `nouns` (205 Karten) im `de`-Pack sowie `name.fr: Noms` ergänzen, Pack-Version anheben und prüfen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang

- Drin: 205 A2-Karten in `packs/languages/de/categories/nouns.yaml` mit `tr.fr`, `name.fr: Noms`, `pack.yaml` Version 1.13.0 → 1.14.0, `npm run check`
- Nicht drin: B1+ im `de`-Pack, weitere `fr`-Themen aus `es` (`toilet`, `interjections`, `conjunctions`)

## Plan

1. `tmp/de-fr-nouns.tsv` lesen und sorgfältig auf Französisch übersetzen
2. `--apply` ausführen, `name.fr: Noms` und `version: 1.14.0` setzen, TSV löschen, `npm run format`
3. `npm run check` und `npm run validate -- --base main`, dann Skill `session-end`
