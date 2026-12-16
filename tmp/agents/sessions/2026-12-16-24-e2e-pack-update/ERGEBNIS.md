# Ergebnis – Session 2026-12-16-24-e2e-pack-update – E2E für Pack-Update beim Start

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (186 Tests, Lint, Validate, Build, Budgets: Shell 52,9/60 KB gzip); `e2e-sw` 20/20, dreimal hintereinander

## Kurzfassung
`agent/e2e-sw.mjs` prüft jetzt das Hintergrund-Pack-Update beim Start: alte Versionen aller Sprach-Packs und von `designs/es` liegen in `flla-packs`, dazu ein Pack, das die Registry nicht mehr kennt; nach dem Reload sind die neuen Versionen gespeichert, alte und verwaiste gelöscht, und keine Pack-Datei wurde von der Seite zweimal angefragt. Der Doppel-Download des Kurs-Packs beim Start ist behoben.

## Geändert
- `scripts/agent/e2e-sw.mjs` – neuer Schritt nach dem Installierbarkeits-Check: Kurs wählen, alte Packs + verwaistes `languages/zz` in den Cache legen, Reload, zwei Checks (gespeichert/gelöscht, keine Doppel-Anfrage via `Network.requestWillBeSent`)
- `src/ui/packs.js` – `fetchVerified` teilt gleichzeitige Downloads derselben URL (`inFlight`-Map, nach Abschluss leer)
- `src/ui/pack-store.js` – `downloadFiles` überspringt Dateien, die seit dem Erstellen der Liste gespeichert wurden (`cache.match`)
- `scripts/INDEX.md` – Zeile e2e-sw ergänzt

## Entscheidungen
- Zwei Maßnahmen statt einer: Ursache war nicht Gleichzeitigkeit, sondern dass `updatePacks` die Cache-Liste las, bevor die View das Kurs-Pack gespeichert hatte (SW lieferte dann aus dem Cache, aber Seite hashte + speicherte doppelt). `cache.match` fängt das; `inFlight` den echten Parallelfall. Keine neue D-Nummer (Detail zu D47).

## Offen
- Kein E2E für `needsApp` (neues Pack braucht neuere App → App-Update-Prüfung); bräuchte eine manipulierte Registry.
- Registry-Text `changes` im Toast, Badge „N Updates“ bei ausgeschaltetem Auto-Update (ROADMAP Phase 2).

## Nächster Schritt
Phase 3: Einstellungen/Über/Datenschutz-Seite + `PRIVACY.md`, Spenden-Link.

## Hinweise für die nächste Session
- Frischer Browser hat keinen Kurs: `#/` lädt dann kein Sprach-Pack. Wer Kurs-Verhalten testen will, muss erst `.course-row` klicken (sonst ist der Check wertlos – ohne Kurswahl blieb der Doppel-Check auch ohne Fix grün).
- Gegenprobe gemacht: ohne Fix meldet der Check `languages/de-….json` 2×.
- Chrome: `CHROME=~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome` (nicht im PATH).
