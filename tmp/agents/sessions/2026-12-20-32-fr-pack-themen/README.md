# Session 2026-12-20-32-fr-pack-themen – Französisch-Pack: Themen toilet, interjections, conjunctions

**Auftrag:** Die fehlenden Themen `toilet`, `interjections` und `conjunctions` (nach Vorbild des `es`-Packs) ins `fr`-Pack aufnehmen, `pack.yaml` aktualisieren und validieren.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (erster Teil)

## Umfang
- Drin: `packs/languages/fr/categories/{toilet,interjections,conjunctions}.yaml`, Update `packs/languages/fr/pack.yaml` (`categories`, `path`, `version` → `0.4.0`), `npm run format`, `npm run check`.
- Nicht drin: `tr.fr` im `de`-Pack ab B1 (kommt als nächste Aufgabe in STATUS).

## Plan
1. `es`-Vorlagen (`toilet`, `interjections`, `conjunctions`, `pack.yaml`) und `new-pack/rules.md` prüfen
2. Drei Kategorie-Dateien für `fr` (mit `de`/`en`-Übersetzungen, A1–B2, Beispielen) erstellen
3. `packs/languages/fr/pack.yaml` aktualisieren (Kategorien, Lernweg, Version)
4. `npm run format`, `npm run validate -- --base main`, `npm run check`
5. Skill `session-end`
