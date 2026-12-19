# Session 2026-12-19-04-grammatik-tabellen – Weitere Grammatiktabellen

**Auftrag:** Grammatiktabellen für de (Präteritum) und en (past simple) ergänzen, Muster `de/grammar/perfect.yaml`. Ergebnis: neue `grammar/<id>.yaml`-Dateien, validiert und im Pack eingebettet.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 und 2 warten auf Gerät, Push-Freigabe bzw. CI-Lauf des Maintainers).

## Umfang
- Drin: de Präteritum, en past simple (Tabellen, Schema `grammar.schema.yaml`, `checkGrammar`), Pack-`version` anheben (minor), `npm run check`.
- Nicht drin: Kleinigkeit „Frage 1 von 10“-Notiz bei Verbformen, Vorlesen im Tipp-Test, Pack-Autor-Anleitung (bleiben in STATUS).

## Plan
1. Muster `packs/languages/de/grammar/perfect.yaml` und Schema lesen (nur Ausschnitte), dann `grammar/` für de und en anlegen.
2. `npm run validate`, Pack-Versionen anheben, Tests (`node --test`).
3. `npm run check`, dann Skill `session-end`.
