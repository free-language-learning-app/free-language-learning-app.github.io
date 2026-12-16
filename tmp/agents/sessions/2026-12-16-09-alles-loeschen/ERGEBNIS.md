# Ergebnis – Session 2026-12-16-09 – Alles löschen + persist()

**Status:** 🟡 teilweise  ·  **Prüfung:** `npm run check` grün, 131 Tests; Screenshot Dialog hell/dunkel (390 px)

## Kurzfassung
Einstellungen haben jetzt „Alle meine Daten löschen“ mit Bestätigungs-Dialog: leert alle IndexedDB-Stores
und den Cache `flla-packs`, dann Reload. `requestPersistence()` liegt getestet im Core, wird aber noch
nicht aufgerufen – es gibt noch keine Lerneinheit.

## Geändert
- `src/core/device-data.js` – `requestPersistence`, `eraseLearnerData`, `LEARNER_CACHES`
- `test/core/device-data.test.mjs` – 5 Tests (einmal fragen, Fallbacks, Löschen trotz Cache-Fehler, Cache-Name = sw.js)
- `src/ui/confirm.js` – `confirmSheet()`: `<dialog>`-Frage, Abbrechen hat Fokus
- `src/ui/views/index.js` – Abschnitt „Löschen“ in Settings; `src/app.js` – `ctx.eraseAll`
- `packs/ui/en.yaml`, `de.yaml` – `settings.resetHint/resetAction/resetFailed`, 1.4.0
- ARCHITECTURE §7 + D40, ROADMAP, CHANGELOG

## Entscheidungen
- Shell-Cache bleibt, nur `flla-packs` wird gelöscht – sonst offline kaputt bis zum nächsten Update → D40
- Stores leeren statt `deleteDatabase` (blockiert, solange ein anderer Tab die DB offen hat) → D40
- persist() nur einmal fragen, Antwort in `meta.db.persistAskedAt` (Firefox zeigt jedes Mal einen Prompt) → D40

## Offen
- `requestPersistence(storage, navigator.storage, new Date())` nach der ersten Lerneinheit aufrufen
- Andere offene Tabs behalten Einstellungen im Speicher und können sie nach dem Löschen wieder schreiben
- Klick auf „Alles löschen“ selbst nicht im Browser durchgespielt (nur Dialog per `shot`)

## Nächster Schritt
STATUS Aufgabe 1 (Firefox Desktop) oder Kurse anzeigen – dort persist() verdrahten.

## Hinweise für die nächste Session
- Dialog prüfen: `npm run shot -- '#/settings' --click '.card:last-child .button'`
- `confirmSheet({ t, title, text, action })` für weitere Rückfragen wiederverwenden (Promise<boolean>)
- Neuer Cache mit Lernerdaten → in `LEARNER_CACHES` eintragen; der Test prüft den Namen gegen sw.js
