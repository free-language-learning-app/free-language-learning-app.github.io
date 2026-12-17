# Ergebnis – Session 2026-12-17-16 – Sprachausgabe auf Karten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (exit 0); `e2e-speech.mjs` 14/14, `e2e-swipe.mjs` grün

## Kurzfassung
Karteikarten haben jetzt „Anhören“ (Begriff) und „Beispiel“ (Beispielsatz, nur auf der umgedrehten Karte) per Web Speech API.
Die Knöpfe erscheinen nur, wenn das Gerät eine Stimme für das `locale` des Packs hat. Online-Stimmen sind Opt-in, das Sprechtempo stellt man in den Einstellungen ein (50–150 %).

## Geändert
- `src/core/speech.js` (neu) – `pickVoice` (erst genaues Locale, dann gleiche Sprache, Browser-Default zuerst; ohne Opt-in nur `localService !== false`), `speechText` (erste Form einer Liste), `SPEECH_RATE`, `isSpeechRate`
- `src/ui/speech.js` (neu) – `voiceFor`, `watchVoices` (`voiceschanged`), `speak`, `stopSpeaking`; Feature-Detection bei jedem Aufruf
- `src/core/settings.js` – `speechRate` (Default 1), `onlineVoices` (Default false)
- `src/ui/views/flashcards.js` – Knopfzeile unter der Karte (außerhalb des Karten-Buttons), Ausgabe stoppt bei nächster Karte und beim Cleanup
- `src/ui/views/index.js` – Einstellungen: Regler „Sprechtempo der Karten“ (speichert bei `change`) + Checkbox „Auch Online-Stimmen nutzen“ mit Erklärung
- `src/styles/base.css` – `input[type=range]`, `.flash-listen-row`
- `packs/ui/en.yaml`, `de.yaml` → 1.31.0 (`learn.listen/listenExample/example`, `settings.speechRate/speechHint/onlineVoices/onlineVoicesHint`)
- `test/core/speech.test.mjs` (neu), `test/core/storage.test.mjs` (Settings-Felder)
- `scripts/agent/e2e-speech.mjs` (neu), `scripts/build/shot.mjs` `--voices`, `scripts/INDEX.md`
- `docs/ARCHITECTURE.md` D73, `CHANGELOG.md`, `docs/ROADMAP.md`

## Entscheidungen
- Kein automatisches Vorlesen beim Umdrehen, nur per Tippen (Geste, die Browser für Audio erwarten; leise in der Öffentlichkeit) → D73
- Ohne passende Gerätestimme ist der Knopf ausgeblendet; es gibt keinen Rückgriff auf die Default-Stimme des Browsers für `utterance.lang`, weil das eine Online-Stimme sein kann → D73
- Kein Sprach-Opt-in nötig: Gerätestimmen schicken nichts weg. Opt-in nur für Online-Stimmen (§16)
- Beispiel-Knopf mit kurzem Label „Beispiel“ und vollem aria-label „Beispiel anhören“ (WCAG 2.5.3), damit beide Knöpfe in eine Zeile passen

## Offen
- Tipp-Test (`#/test`) hat noch kein Vorlesen (bewusst nur Karteikarten laut Roadmap)
- Echte Stimmen nur emuliert geprüft (Headless hat keine); auf echtem Gerät anhören (Chrome Android, iOS Safari, Firefox)

## Nächster Schritt
Nächster offener ROADMAP-Punkt Phase 2: E2E-Smoke + axe in CI, oder Grammatik-Schema.

## Hinweise für die nächste Session
- `node scripts/agent/e2e-speech.mjs` nach Änderungen an Karteikarte/Sprachausgabe. Fake-`speechSynthesis` wird per Query `?speech=none|local|online` gewählt (sessionStorage geht auf `about:blank` nicht → SecurityError).
- Screenshot mit Knöpfen: `npm run shot -- '#/learn' --voices --theme light --click '.course-row' --click '#choose-level ~ ul .course-row' --click '#learn-now ~ .flash-actions .button' --click '.flash-actions .flash-button'`
- Einmal ist der erste Seitenaufruf im E2E nach 8 s abgebrochen (Kaltstart), beim zweiten Lauf ging es; nicht gleich als Fehler werten.
- Regler-Werte sind Float (0.7000000000000001): `isSpeechRate` toleriert das, beim Speichern wird auf eine Nachkommastelle gerundet.
- Knöpfe in der Karte dürfen nicht in `.flash-flip` (Button in Button); die Zeile sitzt im `section.flashcard` und wird bei `finish()` mit ersetzt.
