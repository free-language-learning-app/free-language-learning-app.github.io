# Session 2026-12-16-45-gamification-streak – Gamification: Streak (erster Teil)

**Auftrag:** Lernserie (Streak) einführen: zählt aufeinanderfolgende Lerntage aus gespeicherten Lernerdaten, im Kern als pure Logik in `src/core/` mit `node:test`-Tests, Anzeige in der Kursübersicht. Ziel ist außerdem, die Grundlage für den offenen Roadmap-Punkt „Gentle donation hint after milestones (§14; needs streaks)“ zu legen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Roadmap Phase 3: Gamification), weil Nr. 1 (¡Vamos!-Export) auf den Maintainer wartet, Nr. 2 (geteiltes Pack > 250 KB) nicht eintritt (de 146,5 KB) und Nr. 3 (`test.right` entfernen) nur mit fälligem UI-Pack-Bump gilt.

## Umfang
- Drin: Streak-Berechnung in `src/core/` (Zeitpunkt `now` übergeben, Lokalzeit-Tag), Tests in `test/`, Anzeige in Kursübersicht per `t()`-Keys (en + de), Datenschutz-Check (lokal, keine Netzwerkzugriffe).
- Nicht drin: Abzeichen, Wochenrückblick, Ruhemodus, Donation-Hinweis (kommen als nächste Aufgaben in STATUS).

## Plan
1. `src/core/` Streak-Logik prüfen (Lernerdaten in `core/learner-store.js`), reine Funktion + Tests.
2. Anzeige in Kursübersicht (`ui/views`), UI-Keys in `packs/ui/en.yaml` und `de.yaml`.
3. `npm run check`, dann Skill `session-end`.
