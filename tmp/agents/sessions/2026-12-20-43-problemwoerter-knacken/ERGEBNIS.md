# Ergebnis – Session 2026-12-20-43 – Problemwörter knacken (5er-Runde)

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (357/357 Tests, 8/8 Packs valide, App-Shell 98.7/150.0 KB gzip, Biome lint ohne neue Warnungen) · `e2e-smoke.mjs` + gezielter CDP-E2E-Check gegen `_site` grün

## Kurzfassung
Gezielte 5er-Mini-Runde „Problemwörter knacken“ (`#/hard`, Phase 6 Priority 1 Quick Win) ist fertig. Die schwierigsten Wörter (sortiert über `hardCards`) durchlaufen drei aufeinander aufbauende Stufen (Anhören + Beispiel/Merkhilfe + MC → Lückentext oder Anfangsbuchstaben-Hinweis → Frei tippen); drei richtige Antworten in Folge knacken ein Wort mit Maskottchen-`party`-Reaktion (im Ruhemodus deaktiviert) und `rateTest("right")` (D76).

## Geändert
- `src/core/exercises/hard-words.js` – Kernlogik (`selectHardWords`, `maskHint`, `createHardRound`, `stageFor`, `currentStep`, `answerHardStep`; `HARD_ROUND_SIZE=5`, `CRACK_STREAK=3`)
- `test/core/hard-words.test.mjs` – 4 Unit-Tests für Auswahl, Maskierung und Stufenlogik
- `src/ui/views/hard-words.js` – View für Route `#/hard` mit 3 Stufen, Pips, Fehler-Reset, „Geknackt!“-Feedback und Ruhemodus
- `src/ui/react.js` – `coach.celebrate()` für die `party`-Reaktion des Maskottchens
- `src/ui/views/index.js` – Route `hard: hardWordsView` registriert
- `src/ui/shell.js` – Navigation `hard: "progress"` ergänzt
- `src/ui/views/progress.js` – CTA-Button im Abschnitt „Schwierige Wörter“
- `src/ui/views/practice.js` – Einstiegskarte bei vorhandenen Problemwörtern; doppelte `quick`-Zeile entfernt
- `src/styles/base.css` – Token-Styles `.hard-cta`, `.hard-stage`, `.hard-pips`, `.hard-example`, `.hard-mnemonic`, `.hard-hint`
- `packs/ui/en.yaml`, `packs/ui/de.yaml` – `hard.*`-Keys ergänzt (`1.42.0` → `1.43.0`)
- `docs/ARCHITECTURE.md` – Entscheidung D94 eingetragen
- `docs/ROADMAP.md`, `docs/STATUS.md`, `CHANGELOG.md` – Abschlussdoku nachgeführt

## Entscheidungen
- 3-Stufen-Scaffolding ohne eigenen Store, Leitner-Box wird erst beim Knacken via `rateTest("right")` angehoben (D76), Fehler setzen nur den Runden-Streak auf 0 – vermeidet Bestrafung beim Üben → ARCHITECTURE §18 D94

## Offen
- Keine offenen Punkte in dieser Aufgabe.

## Nächster Schritt
Nächster Phase-6-Priority-1-Quick-Win: „Eigene Merkhilfe pro Karte“ (`My mnemonic` auf der Kartenrückseite, IndexedDB + JSON-Backup).

## Hinweise für die nächste Session
- `packs/ui/{en,de}.yaml` stehen auf `1.43.0`, nächste D-Nummer nach `D94` ist `D95`.
- Vor E2E immer `npm run build` ausführen; für schnelle UI-Checks `node scripts/agent/e2e-smoke.mjs --root _site` nutzen.
- Im Ruhemodus werden Animationen und `coach.celebrate()` bewusst übersprungen.
