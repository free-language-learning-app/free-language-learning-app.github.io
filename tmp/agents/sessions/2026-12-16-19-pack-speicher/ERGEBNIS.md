# Ergebnis – Session 2026-12-16-19-pack-speicher – Sprach-Pack im Speicher halten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 173 Tests, Budgets ok, sw.js precacht `core/pack-cache.js`

## Kurzfassung
`loadPack` hatte schon einen Map-Cache, der aber erst nach fertigem Laden befüllt wurde. Gleichzeitige Aufrufe
(z. B. Views beim Kurswechsel) luden und hashten das Pack doppelt, alte Pack-Versionen blieben für immer im Speicher.
Neu: `core/pack-cache.js` hält das Promise, eine Version je Pack und vergisst Fehler.

## Geändert
- `src/core/pack-cache.js` – neu: `createPackCache(load)`, rein, Loader wird übergeben
- `src/ui/packs.js` – `loadPack = createPackCache(fetchVerified + JSON.parse)`, alte `loaded`-Map entfernt
- `test/core/pack-cache.test.mjs` – 6 Tests (gleichzeitig, Speicher, getrennte Packs, Versionswechsel, Retry nach Fehler, synchroner Throw)

## Entscheidungen
- Schlüssel `kind:id`, Wert `{ url, promise }`: neue URL (Content-Hash) ersetzt die alte, so bleibt höchstens eine Version eines großen Sprach-Packs im Speicher.
- Abgelehntes Promise wird gelöscht, damit „Erneut versuchen“ wirklich neu lädt (vorher: kein Cache bei Fehler, jetzt explizit getestet).
- Keine Eviction über Pack-Grenzen hinweg: wenige Kurse, je ~80 KB gzip – unnötig.

## Offen
- Nichts zur Aufgabe. Nicht im Browser per Netzwerk-Tab nachgezählt (Logik per Unit-Test belegt).

## Nächster Schritt
STATUS Nr. 1: Design-Auswahl in den Einstellungen + Design mit echtem OFL-Font.

## Hinweise für die nächste Session
- Packs immer über `loadPack(entry)` aus `ui/packs.js` holen, nie selbst `fetch` – dort sitzen Hash-Prüfung und Cache.
- `entry` braucht `kind`, `id`, `url`, `sha256` (Registry-Eintrag, `findPack`).
