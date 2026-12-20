# Session 2026-12-20-12-lernstart-kategorien – Lern-Startseite mit Einstieg und neuen Kategorien

**Auftrag:** Die Einstiegsseite für Lernen schlägt einen Weg zum Anfangen und Weitermachen vor (z. B. empfohlene Kategorien). Neue Kategorien: Konflikt in der Familie, Hausarbeit (Wäsche, Staub saugen, einkaufen, Bad putzen …), Kennenlernen mit Smalltalk. Dazu Vorschläge für weitere sinnvolle Kategorien.
**Quelle:** Nutzerauftrag (Session-Start, kein STATUS-Punkt)

## Umfang
- Drin: Kategorien-Vorschläge (Liste im Chat), Pack-Daten für die drei genannten Kategorien (Sprach-Packs), Empfehlungs-Block auf `#/learn`
- Nicht drin: Feinschliff der Texte und Maskottchen-Sprüche (Humor D84 wartet auf Maintainer)

## Plan
1. Ist-Stand der Lern-Startseite und der Kategorien-Struktur prüfen (`packs/**/categories`, `src/ui/views/`), Grep statt volle Dateien
2. Empfehlungs-Logik zuerst in `src/core/` (pure, Tests in `test/`), dann Anzeige in `src/ui/` mit `t()`-Keys
3. Neue Kategorien in den Sprach-Packs anlegen (Card-Ids stabil, Pack-Version erhöhen)
4. `npm run check`, dann Skill `session-end`
