# Session 2026-12-16-14-manifest-screenshots – Manifest-Screenshots mit Lernansicht

**Auftrag:** Die Manifest-Screenshots (D30) neu erzeugen, so dass die Lernansicht (Kursübersicht, Niveau-Wahl, Karteikarten) zu sehen ist.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (kein Warten auf den Maintainer).

## Umfang
- Drin: `npm run shot -- --manifest` mit passender `--click`-Kette (Kurs wählen, ggf. Lernansicht), Ergebnis in `src/screenshots/` prüfen, Manifest bei Bedarf anpassen.
- Nicht drin: Tipp-Test, Wischgesten, Design `es`, Wortlisten (stehen in STATUS als nächste Aufgaben).

## Plan
1. Ist-Zustand prüfen: `src/screenshots/` und Manifest-Einträge (nur Grep), Klick-Kette aus Session 13 ableiten.
2. `npm run build`, dann `npm run shot -- --manifest --click …` (Chrome ggf. per `CHROME` env), Bild kurz prüfen.
3. `npm run check`, dann Skill `session-end`.
