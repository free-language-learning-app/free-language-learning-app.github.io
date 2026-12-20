# Session 2026-12-20-09-verbformen – Verbformen weitere Zeiten

**Auftrag:** Phase 4 weiter: Verbformen-Tabellen für weitere Zeiten bzw. Sprachen ergänzen (ROADMAP „Exercises … verb forms“), ohne neue Logik zu erfinden.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nr. 1 wartet auf Maintainer-Entscheidung zum Humor-Ton; Nr. 3 „später“ laut Maintainer).

## Umfang
- Drin: eine weitere Grammatik-Tabelle bzw. Zeit je Sprach-Pack (`grammar/<id>.yaml`, Schema `grammar.schema.yaml`), Pack-Version heben, `npm run check`.
- Nicht drin: Humor-Texte (Nr. 1), CI-Nachschau (Nr. 3), Phase 5 E2E-Browser.

## Plan
1. Bestehende Grammatik-Dateien und Verbformen-Runde (`core/grammar.js`) per Grep prüfen, Lücke für eine Zeit festlegen.
2. Tabelle als Pack-Daten ergänzen, `version` heben, `npm run validate`.
3. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS).
