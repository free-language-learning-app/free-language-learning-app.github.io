# Session 2026-12-16-09-alles-loeschen – Alles löschen + persist()

**Auftrag:** „Alles löschen“ in den Einstellungen (mit Bestätigung) und `navigator.storage.persist()` einmalig anfragen (§7).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Core `device-data.js` (requestPersistence, eraseLearnerData) + Tests, Settings-Abschnitt, Bestätigungs-Dialog, UI-Texte en/de.
- Nicht drin: persist() aufrufen – es gibt noch keine Lerneinheit; Aufruf kommt mit den Kursen.

## Plan
1. Core + Tests
2. UI (confirm.js, Settings), app.js
3. `npm run check`, dann Skill `session-end`
