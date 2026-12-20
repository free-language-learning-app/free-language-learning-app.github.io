# Ergebnis – Session 2026-12-20-06 – Kleine Reaktions-Animationen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün; `e2e-reactions` 5/5, `e2e-smoke` (axe) grün

## Kurzfassung
In Tipp-Test, Tipp-Runden (Verbformen, Lückentext, Hören) und Multiple Choice wackelt die Karte bei einer falschen Antwort kurz; neben einer Serien-Zeile (D84, jede 5. richtige in Folge) erscheint das Maskottchen und hüpft. Bewegung nur bei `prefers-reduced-motion: no-preference`, im Ruhemodus keine Reaktion.

## Geändert
- `src/ui/react.js` (neu) – `react(ctx, card, feedback, verdict, kind)`: Wackeln (Klasse neu starten) + Maskottchen `alt=""` bei `streak`
- `src/ui/voice.js` – `roundVoice` merkt sich die Art der letzten Zeile in `say.kind`
- `src/ui/views/test.js`, `practice/typed-round.js`, `practice/multiple-choice.js` – Aufruf von `react` nach dem Feedback
- `src/styles/base.css` – `.react-shake` (Keyframes über `translate`), `.react-mascot` (2,5 rem, `celebrate-hop`)
- `scripts/agent/e2e-reactions.mjs` (neu) + Zeile in `scripts/INDEX.md`
- ARCHITECTURE §18 D85, CHANGELOG „Unreleased“, ROADMAP

## Entscheidungen
- Karteikarte „nochmal“ wackelt nicht: das ist Selbsteinschätzung, kein Fehler, und die Karte fliegt ohnehin weg → D85
- Ruhemodus (D65) lässt beide Reaktionen weg; der Text sagt ohnehin alles → D85
- Wackeln mit `translate` statt `transform`, damit es nicht mit Flug/Übergang der `.flashcard` kollidiert

## Offen
- Nichts. Optisch auf dem Gerät (Chrome Android) noch nicht gesehen.

## Nächster Schritt
STATUS Nr. 1 (Humor-Ton, wartet auf Maintainer) oder Nr. 2 Fortschrittsansicht.

## Hinweise für die nächste Session
- Änderung an Runden-Feedback oder dessen Animationen → `node scripts/agent/e2e-reactions.mjs`.
- Eine echte 5er-Serie ist im E2E Glückssache; das Script ruft `ui/react.js` per `import()` direkt in der Seite auf.
- Zweimal `#/practice` hintereinander rendert nicht neu → vorher `about:blank` laden.
- `react` erwartet das schon gefüllte Feedback (Maskottchen per `prepend`).
