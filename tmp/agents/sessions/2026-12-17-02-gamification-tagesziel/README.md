# Session 2026-12-17-02-gamification-tagesziel – Gamification: Tagesziel + XP

**Auftrag:** Tagesziel und XP in die Lernserie einbauen (`days.xp`, `goalReached`), Basis in `core/gamification.js`. Ergebnis: Tagesziel wird gezählt und angezeigt, Tests grün.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Gamification weiter)

## Umfang
- Drin: `core/gamification.js` (XP je Bewertung, `goalReached`), Store `days` erweitern (Migration, falls Schema ändert), Anzeige auf der Lernkarte, Tests in `test/`.
- Nicht drin: Abzeichen, Wochenrückblick, Ruhemodus, Spenden-Hinweis (bleiben als STATUS-Aufgabe 2 offen).

## Übersprungene Aufgaben
- Nr. 1 (release-push v0.40.0): wartet auf Zustimmung des Maintainers.
- Nr. 3 (¡Vamos!-Export committen/deployen): wartet auf Zustimmung des Maintainers.

## Plan
1. Stand von `core/gamification.js` und Store `days` prüfen (Grep, keine Volltext-Lektüre).
2. XP-Logik und `goalReached` als pure Core-Funktionen mit `now` als Parameter, Tests in `test/`.
3. Anzeige auf der Lernkarte (`ui/`), Texte über `t()` in `packs/ui/en.yaml` und `de.yaml`.
4. `npm run check`, dann Skill `session-end` (Version hebt der Hook beim Commit).
