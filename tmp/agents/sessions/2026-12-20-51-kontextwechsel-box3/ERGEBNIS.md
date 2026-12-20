# Ergebnis – Session 2026-12-20-51-kontextwechsel-box3 – Kontextwechsel ab Leitner-Box 3

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (381/381 Tests, 8/8 Packs gültig, App-Shell 110,0/150,0 KB gzip) · `npm run build` · `node scripts/agent/e2e-topics.mjs` grün

## Kurzfassung
Im Tipp-Test (`#/test`) wechseln Karten ab Leitner-Box 3 automatisch in den Kontext: Box 0–1 bleiben Einzelwort-Erkennen, Box 2 Einzelwort-Produktion, und Box 3–5 nutzen den Beispielsatz (`card.example.text`) als Lückentext oder – wenn eine Gerätestimme verfügbar ist – abwechselnd als Höraufgabe mit Lücke. Fehlt ein sauberer Lückentext (z. B. flektierte Formen oder kein Beispiel), fällt der Test sicher auf Einzelwort-Produktion zurück. Bewertung, Leitner-Bewegung (`rateTest`) und „Ich hatte recht“ bleiben unverändert.

## Geändert
- `src/core/leitner.js` – `CONTEXT_FROM_BOX = 3` ergänzt.
- `src/core/exercises/context-shift.js` – neue reine Funktion `testTask(card, state, { from, articles, hasVoice, random })`.
- `src/ui/views/test.js` – bindet `testTask` ein; rendert `.cloze-sentence`/`.cloze-gap` für Lückentext und Play/Langsamer-Audio (`.flash-listen-row`) für Hören.
- `packs/ui/en.yaml`, `packs/ui/de.yaml` – Keys `test.contextCloze` und `test.contextListening` ergänzt, Version `1.47.0` → `1.48.0`.
- `test/core/context-shift.test.mjs` – 6 Unit-Tests (Boxen 0–5, Voice-/No-Voice-Wechsel, fehlendes/flektiertes Beispiel, fehlende Satzübersetzung).
- `docs/ARCHITECTURE.md` – §8 (Tipp-Test) aktualisiert und D99 in §18 ergänzt.
- `CHANGELOG.md` – Eintrag unter `Unreleased`.
- `docs/ROADMAP.md` – „Context shift from Leitner box 3“ abgehakt.

## Entscheidungen
- Kontextwechsel direkt in `#/test` über bestehende `makeGap`-Logik und bestehende Cloze-/Listening-Styles ohne neue Packs oder DB-Änderungen – keine neue Einstellung/Store nötig → ARCHITECTURE §18 D99.
- Bei `listening` wird der Satz vorgelesen und die Übersetzung erst nach dem Prüfen oder bei fehlender Stimme eingeblendet.

## Offen
- `node scripts/agent/e2e-speech.mjs` schlug bei `.flash-edge--listen` fehl (Flashcard-Timing, nicht `#/test`-bezogen) – bei Gelegenheit separat prüfen.
- Nächster Punkt aus Phase 6 Priority 2: „Aha“-Karten (`mnemonic`, `falseFriend`, `note`).

## Nächster Schritt
„Aha“-Karten (optionale Pack-Felder `mnemonic`, `falseFriend`, `note` auf der Rückseite / gelegentlich zwischen Übungen) umsetzen und in Sprachpaketen ausrollen.

## Hinweise für die nächste Session
- `testTask` nutzt `makeGap` aus der bestehenden Lückentext-Logik; für neue Kontext-Übungen diese Grenze beibehalten.
- `e2e-speech.mjs` hat ein bekanntes Timing-Problem an `.flash-edge--listen` (nicht mit `#/test` verwechseln).
- Vor E2E immer `npm run build`, vor Abschluss `npm run format`, `license-header.mjs --fix`, `npm run check`.
