# Session 2026-12-16-46-kategorien-waehlbar – Kategorien für Karteikarten wählbar

**Auftrag:** Karteikarten-Runde soll einzelne Kategorien eines Kurses wählbar machen (heute werden sie nur in `course.js` `overview()` aufgelistet, ohne Auswahl). Logik zuerst in `core/` (Kurs/Auswahl), dann `levelCards`/`selectSession` in der UI.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Wunsch Maintainer)

## Umfang
- Drin: Auswahl der Kategorien pro Kurs (Settings-/Kurs-Ansicht), Speicherung in `settings.course`-nahen Daten, Anwendung in der Kartenauswahl; Tests in `test/`; §7 `courses` in ARCHITECTURE aktualisieren
- Nicht drin: Umdrehen der Karte (STATUS Nr. 2), Tagesziel/XP (Nr. 3)

## Plan
1. `md-section.mjs docs/ARCHITECTURE.md "7"` (oder Heading „courses“) lesen, `core/courses.js` und `core/leitner.js` prüfen
2. Auswahllogik in `core/` mit `node:test`-Tests
3. UI in `ui/views/course.js` / `flashcards.js`, neue Texte in `packs/ui/en.yaml` + `de.yaml`
4. `npm run check`, E2E `node scripts/agent/e2e-swipe.mjs` (falls Karteikarten-View geändert), dann Skill `session-end`
