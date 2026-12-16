# Ergebnis – Session 2026-12-16-18 – Wischgesten mit Touch-Emulation gegenprüfen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 167 Tests (vorher 164); `node scripts/agent/e2e-swipe.mjs`: alle Fälle grün (3× stabil)

## Kurzfassung
Neues E2E-Skript schickt echte Touch-Events (CDP `Input.dispatchTouchEvent`, mobiler Viewport) an eine aufgedeckte Karte, LTR und RTL. Schwellen, `touch-action: pan-y`, Vertikal-Scrollen und „vor dem Aufdecken“ passen. Ein Fehler gefunden und behoben: Die Flick-Geschwindigkeit war der Mittelwert der ganzen Geste – wer den Finger kurz ruhen ließ und dann schnippte, bekam nie einen Flick.

## Geändert
- `src/core/swipe.js` – neu `releaseSpeed(samples)` (Geschwindigkeit der letzten 100 ms, mit Vorzeichen); `swipeDirection` nimmt optional `speed`, Flick zählt nur in Richtung der Gesamtstrecke
- `src/ui/views/flashcards.js` – sammelt Pointer-Positionen der letzten ~200 ms, übergibt `releaseSpeed`
- `test/core/swipe.test.mjs` – 3 Tests (Release-Speed, Flick nach Pause, Flick gegen die Strecke)
- `scripts/agent/e2e-swipe.mjs` – neu, in `scripts/INDEX.md`
- `scripts/build/shot.mjs` – Klickfolge zur Karte repariert (`#learn-now ~ .flash-actions .button`; seit Tipp-Test kaputt, betraf `--manifest`)
- `CHANGELOG.md` – Swipe-Zeile ergänzt

## Entscheidungen
- Flick-Speed über ein 100-ms-Fenster am Ende (wie Velocity-Tracker), Schwellen selbst unverändert – Messung bestätigt sie.

## Offen
- Test auf echtem Touch-Gerät (Maintainer).

## Nächster Schritt
STATUS Nr. 1: Sprach-Pack beim Kurswechsel nur einmal laden.

## Hinweise für die nächste Session
- `CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome) node scripts/agent/e2e-swipe.mjs`; bei Fehlschlag druckt es die Pointer-Events.
- CDP-Touch ist langsam (~20–30 ms je Event): 40 px „Flick“ wird real ~0,4 px/ms → kein Flick. Flick-Fälle daher 70 px ohne Pausen (unter der Strecken-Schwelle ~90 px bei 390 px).
- Ohne Korrektur scheitert genau „flick after a rest“ – gutes Regressionssignal.
- Formatter ist Biome (`npx biome format --write …`), nicht Prettier.
