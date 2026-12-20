# Ergebnis – Session 2026-12-20-01 – Wischgesten für Karteikarten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (326 Tests), `e2e-swipe`/`e2e-smoke`/`e2e-speech`/`e2e-confetti` grün, Screenshots 390 px hell/dunkel + Manifest neu

## Kurzfassung
Karteikarten werden jetzt mit vier Gesten gesteuert (rechts gewusst, links nochmal, oben anhören Wort + Beispiel, unten letzte Bewertung zurück), auch ohne Umdrehen. Dieselben vier Aktionen sitzen als Knöpfe ✓ ↻ 🔊 ↶ am Kartenrand (leuchten beim Ziehen auf); die Tasten unter der Karte sind weg. Neu: Zähler ✓/✗, Gesten-Hilfe mit Animationen, Wegflieg-Animation (neue Karte nach 500 ms).

## Geändert
- `src/core/swipe.js` – `swipeDirection` kennt up/down (`height`, `speedY`), `releaseSpeed(samples, axis)`, `swipeAction` ersetzt `swipeRating`
- `src/core/gamification.js` – `removeExercise` (Tagesrekord zurück, Ziel-Bonus bleibt)
- `src/core/learner-store.js` – `undoExercise`, `restoreProgress` (ohne Vorzustand → Eintrag löschen)
- `src/ui/views/flashcards.js` – Verlauf (`history`) für Rückgängig, Randknöpfe, Zähler, `leave()`-Animation, Tasten ↑/↓, ←/→ auch ungedreht
- `src/ui/gesture-help.js` (neu) – Dialog „Wisch die Karte“ mit Mini-Karten-Animationen (Reduced Motion: Pfeile)
- `src/styles/base.css` – `.flash-stage`, `.flash-edge*`, `.flash-bar`, `.flying`/`.entering`, Gesten-Hilfe; Hörknopf-Zeile entfernt
- `packs/ui/en|de.yaml` 1.37.0 – neue `learn.*`-Keys; `learn.showAnswer`, `learn.listenExample`, `learn.example` entfernt
- `scripts/agent/e2e-swipe|smoke|speech|confetti.mjs` – auf Randknöpfe/neue Gesten umgestellt
- `scripts/build/shot.mjs` – schmale Breite emuliert Touch; `--manifest` klickt `.flash-flip`
- `src/screenshots/learn-*.png` neu · ARCHITECTURE §8 + D83 · CHANGELOG Unreleased · ROADMAP „Later“ (eigene Wörter, Nachschlage-Link, Handschrift)

## Entscheidungen
- Rechts = gewusst (wie bisher, Konvention; Maintainer bestätigt) – Wischen auch ungedreht erlaubt – unten = Rückgängig (→ D83)
- Randknöpfe auf allen Geräten statt Tasten unter der Karte (Maintainer-Wunsch); sie sind zugleich die Alternative für Maus/Tastatur/Screenreader (WCAG 2.5.1)
- Google-Translate-API nicht in die Roadmap (Drittanfrage zur Laufzeit), stattdessen optionaler Nachschlage-Link

## Offen
- Auf echtem Handy prüfen: Gefühl der Schwellen oben/unten, Animationstempo (`LEAVE_MS` 500, Flug 0,3 s in CSS), `touch-action: none` auf der Karte (Seite scrollt nur außerhalb)
- Rückgängig nur innerhalb der laufenden Runde; nach Rundenende nicht mehr

## Nächster Schritt
Maintainer testet auf Chrome Android; ggf. Tempo/Schwellen nachjustieren.

## Hinweise für die nächste Session
- Tempo: `LEAVE_MS` in `flashcards.js` + `.flashcard.flying` (0,3 s) und `flash-enter` (0,25 s) in `base.css`; E2E warten 600–900 ms nach einer Bewertung
- In E2E Bewerten per `.flash-edge--good` / `--again`, Umdrehen per `.flash-flip`; nach der letzten Bewertung verschwinden die Randknöpfe (erst nach Flug) → nicht per `click()`-Helfer in Schleife, sondern `evaluate(…?.click())` + `sleep`
- Rückgängig setzt auf Stapel-Reihenfolge: eine „Nochmal“-Kopie ist immer das letzte Element der Queue (`queue.pop()`)
- Screenshot Telefon: `npm run shot -- '#/learn' --width 390 --lang de --voices --click '.course-row' --click '#choose-level ~ ul .course-row' --click '#learn-now ~ .flash-actions .button'`; Hilfe: zusätzlich `--click '.flash-tool:last-child'`
