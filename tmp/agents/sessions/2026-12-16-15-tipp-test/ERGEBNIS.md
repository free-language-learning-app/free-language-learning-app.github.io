# Ergebnis – Session 2026-12-16-15 – Tipp-Test

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün / 155 Tests / Budgets ok; Screenshot `#/test` (de, 390 px) geprüft

## Kurzfassung
Der Tipp-Test unter `#/test` läuft für Kurs und Niveau: Box 0–1 fragt die Bedeutung ab (Zielsprache → Lernsprache), ab Box 2 das Wort selbst (Produktion). Die Antwortprüfung folgt den `answerCheck`-Regeln der Sprache, in der getippt wird. Richtig = eine Box hoch (bis 5), falsch = eine runter, fast = Box bleibt.

## Geändert
- `src/core/answer-check.js` – neu: `checkAnswer`, `compileRules`, `editDistance` (OSA, Buchstabendreher = 1)
- `src/core/leitner.js` – `rateTest`, `testDirection`, `PRODUCTION_FROM_BOX`; `lastResult` kennt jetzt `almost`
- `src/ui/views/test.js` – neu: Route `#/test`, Sonderzeichen-Tasten (`pack.keyboard`) bei Produktion, „Ich hatte recht“, Zusammenfassung
- `src/ui/views/course.js` – Lernkarte: „Karteikarten“ + Link „Teste dich“; `index.js` Route, `shell.js` `test` → Tab Lernen
- `src/styles/base.css` – `.test-*` (Feld, Tasten ≥ 44 px, Rückmeldung mit Zeichen ✓ ≈ ✗, nicht nur Farbe)
- `packs/ui/en.yaml`, `de.yaml` 1.8.0 – `test.*`, `learn.flashcards`; alte, ungenutzte `test.*`-Platzhalter ersetzt
- `test/core/answer-check.test.mjs` neu, `test/core/leitner.test.mjs` erweitert

## Entscheidungen
- Regeln: Produktion = `answerCheck` des Sprach-Packs, Erkennen = `answerCheck` des UI-Packs der Lernsprache (§5.5), fehlt es → Standardwerte → ARCHITECTURE §18 D44
- Tippfehler zählen erst ab 4 Zeichen je erlaubtem Tippfehler (si/no, the/she) – kurze Wörter sonst falsch „fast“
- Artikel fehlt oder ist anders → fast; `(…)` optional; Akzente bei `lenientDiacritics` = richtig mit Hinweis
- Bewertung wird sofort gespeichert; „Ich hatte recht“ rechnet vom Zustand vor der Frage neu (keine doppelte Box)
- Falsch beantwortete Karten kommen in derselben Runde nicht wieder (sonst zweimal Box runter)

## Offen
- `flashcards.js` zeigt `term`-Listen per `textContent` als „lleno,llena“ (Array) – im Test schon mit „, “ verbunden
- Rückmeldung nach dem Prüfen nicht per Screenshot geprüft (`shot` kann nicht tippen)

## Nächster Schritt
Wischgesten für Karteikarten (STATUS Nr. 2), dabei die `term`-Listen-Anzeige in `flashcards.js` mit beheben.

## Hinweise für die nächste Session
- Chrome: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/*/chrome)`, sonst „no Chrome found“.
- Test-Ansicht per Shot: `npm run shot -- '#/learn' --width 390 --theme light --lang de --click '.course-row' --click '.course-row' --click 'a[href="#/test"]'`
- UI-Packs hatten schon `test.*`-Platzhalter: vor neuen Keys den Präfix greppen (doppelte Keys = Validate-Fehler).
- Neue Exercise-Typen sollen laut §8 nach `core/exercises/` + `ui/views/practice/`; der Test ist bewusst Lernpfad, nicht Übung.
