# Session 2026-12-16-18-wischgesten-touch – Wischgesten gegenprüfen

**Auftrag:** Swipe-Schwellen in `src/core/swipe.js` mit Touch-Emulation (DevTools-Stil, Playwright/CDP) gegenprüfen: Wischen links/rechts bei aufgedeckter Karte, zu kurze Wege ignorieren, vertikales Scrollen nicht stören.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (nicht auf Maintainer wartend; echtes Gerät nur als Rest offen)

## Umfang
- Drin: Touch-Emulation per CDP (`lib/cdp.mjs`), Schwellenprüfung, ggf. kleine Korrektur in `core/swipe.js` + Test in `test/`.
- Nicht drin: Test auf echtem Touch-Gerät (bleibt Maintainer-Aufgabe in STATUS).

## Plan
1. `core/swipe.js` und vorhandene Tests lesen (nur Schwellen-Teil).
2. Touch-Events per CDP an Karteikarte simulieren (Wisch links/rechts/kurz/vertikal).
3. Befund in ERGEBNIS; Korrektur nur bei klarem Fehler.
4. `npm run check`, dann Skill `session-end`.
