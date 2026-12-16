# Session 2026-12-16-47-karte-umdrehen – Karteikarte umdrehen

**Auftrag:** Karteikarte wie in `../spanish-learning-app` umdrehen: ganze Karte tippbar, hin und zurück, ohne Animation bei Reduced Motion. Danach `e2e-swipe.mjs` grün.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (wartet nicht auf Maintainer-Entscheidung, Wunsch ist konkret)

## Umfang
- Drin: Flip-Verhalten in `ui/views/flashcards.js` + CSS (`rotateY`, Design-Tokens, Reduced Motion), Vorlage `frontend-witzig/app.js` `baueKarte` lesen (nur Ausschnitt), Wischen/Tippen nicht brechen, `e2e-swipe.mjs` anpassen falls nötig
- Nicht drin: neue Kartentypen, Gamification (Nr. 2 in STATUS)

## Plan
1. Vorlage `baueKarte` + CSS-`rotateY` in der Nachbar-App per Grep finden, nur den Teil lesen
2. Karte in `flashcards.js` tippbar machen (ganze Karte, hin und zurück), Core unberührt
3. `node scripts/agent/e2e-swipe.mjs`, `npm run check`, dann Skill `session-end`
