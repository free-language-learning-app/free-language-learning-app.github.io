# Session 2026-12-17-19-grammatik-tabellen – Weitere Grammatik-Tabellen

**Auftrag:** Im Tab „Üben“ weitere Grammatik-Tabellen ergänzen (Sprach-Packs, Datei `grammar/<id>.yaml` je Pack), zuerst Spanisch: pretérito perfecto und pretérito indefinido. Ergebnis: Tabellen validieren, Pack-Version gehoben, Tests grün.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 wartet auf Zustimmung zum ¡Vamos!-Export, Nr. 2 auf einen echten Push bzw. Pack-PR).

## Umfang
- Drin: es-Tabellen pretérito perfecto + indefinido (Grammatik-Datei, Id in `pack.grammar`, Pack-`version` heben, Verbformen-Runde nur wenn nötig).
- Nicht drin: de Perfekt, en present simple, Multiple Choice (Phase 4), Vorlesen im Tipp-Test (kommt in STATUS als nächste Aufgabe).

## Plan
1. Bestehende Grammatik-Datei als Vorlage lesen (`packs/languages/es/grammar/`), Schema `grammar.schema.yaml` prüfen.
2. Tabellen ergänzen, Pack-Version heben, `npx biome check --write` auf die YAML.
3. `npm run validate`, `npm run check`, dann Skill `session-end`.
