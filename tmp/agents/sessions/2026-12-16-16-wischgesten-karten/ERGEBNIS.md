# Ergebnis – Session 2026-12-16-16 – Wischgesten für Karteikarten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 163 Tests (vorher 155)

## Kurzfassung
Eine aufgedeckte Karteikarte lässt sich wischen: Richtung der passenden Taste (LTR → gut, ← nochmal; RTL gespiegelt). Die Karte folgt dem Finger nur ohne `prefers-reduced-motion`. `term`-Listen erscheinen als „a, b“.

## Geändert
- `src/core/swipe.js` – neu: `swipeThreshold`, `swipeDirection` (Strecke oder Flick, horizontal dominiert), `swipeRating` (RTL)
- `test/core/swipe.test.mjs` – 7 Tests
- `src/ui/views/flashcards.js` – Pointer-Events auf der Karte, `--swipe-x` per CSSOM, Hinweistext, `cleanup()` entfernt alle Handler; `list()` für `term`
- `src/styles/base.css` – `.flashcard` `touch-action: pan-y` + `transform`, Transition nur bei `no-preference`, `.flash-swipe-hint` nur bei `pointer: coarse`
- `packs/ui/en.yaml`, `de.yaml` – Key `learn.swipeHint`, Version 1.9.0
- `CHANGELOG.md`, `docs/ROADMAP.md`

## Entscheidungen
- Wischen nur bei aufgedeckter Karte – Aufdecken bleibt bewusst (Taste/Space), kein versehentliches Bewerten.
- Schwelle 25 % der Kartenbreite (48–120 px) oder Flick ≥ 24 px bei ≥ 0,5 px/ms; |dx| ≥ 1,5·|dy|, damit Scrollen nie bewertet.
- Hinweis richtungsneutral („zur passenden Taste“), damit er auch in RTL stimmt.
- `element.style.setProperty` ist CSSOM, kein `style`-Attribut → CSP bleibt ohne `unsafe-inline`.

## Offen
- Nicht auf echtem Touch-Gerät getestet (nur Unit-Tests der Logik + Build).

## Nächster Schritt
STATUS Nr. 1 (jetzt: Design `designs/es`), da Wortlisten auf den Maintainer warten.

## Hinweise für die nächste Session
- Swipe-Werte nur in `core/swipe.js` ändern, Tests dort anpassen.
- Gesten im Browser prüfen: Chrome DevTools Touch-Emulation; `shot` kann keine Pointer-Drags.
