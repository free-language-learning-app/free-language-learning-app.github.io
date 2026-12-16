# Session 2026-12-16-16-wischgesten-karten – Wischgesten für Karteikarten

**Auftrag:** Karteikarten-Runde (`src/ui/views/flashcards.js`) per Wischgeste bedienbar machen: nach rechts = gut, nach links = nochmal. `prefers-reduced-motion` beachten. Zusätzlich `term`-Listen mit „, “ statt „a,b“ anzeigen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (kein Warten auf Maintainer)

## Umfang
- Drin: Swipe-Erkennung (Pointer-Events, Logik in `core` als pure Funktion mit Test), Tastatur-/Button-Pfad bleibt, Reduced-Motion, Anzeige `term`-Listen
- Nicht drin: Wortlisten-Import (STATUS Nr. 2), Design `designs/es` (STATUS Nr. 3)

## Plan
1. Ist-Stand `flashcards.js` lesen (nur die Stellen), Swipe-Schwelle als pure Funktion in `src/core/` + `node:test` in `test/`
2. Pointer-Handler in `ui/views/flashcards.js`, CSS nur mit Tokens, Touch-Ziele ≥ 44 px
3. Texte per `t('key')`, `npm run check`, dann Skill `session-end`
