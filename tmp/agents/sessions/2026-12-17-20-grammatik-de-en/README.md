# Session 2026-12-17-20-grammatik-de-en – Grammatik-Tabellen de/en

**Auftrag:** Weitere Grammatik-Tabellen für die Sprach-Packs `de` (Perfekt) und `en` (present simple) nach dem Muster `es/grammar/perfect.yaml` anlegen, damit der Tab „Üben“ sie zeigt.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 wartet auf Zustimmung zum ¡Vamos!-Export, Nr. 2 braucht Maintainer-Entscheid und einen echten CI-Lauf).

## Umfang
- Drin: `packs/languages/de/grammar/` und `packs/languages/en/grammar/` (Pfad prüfen), Ids in `pack.yaml` `grammar`, Pack-`version` heben (minor, Inhalt), Biome, `npm run validate`.
- Nicht drin: Multiple-Choice-Übungsart (Phase 4), Vorlesen im Tipp-Test, ROADMAP-Phase-3-Punkte (`new-pack.mjs`, CONTRIBUTING).

## Plan
1. Muster lesen: `es/grammar/perfect.yaml` und `grammar.schema.yaml` (nur Ausschnitte), Hinweise aus Session 2026-12-17-19-grammatik-tabellen beachten.
2. Tabellen für `de` (Perfekt) und `en` (present simple) anlegen; `pack.yaml` und `version` anpassen.
3. `npx biome check --write <ordner>`, `npm run validate`, `npm run check`, dann Skill `session-end`.
