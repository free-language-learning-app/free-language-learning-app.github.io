# Ergebnis – Session 2026-12-16-23-pack-manager – Pack-Manager und Pack-Updates

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (186 Tests, Lint, Validate, Build, Budgets: Shell 52,4/60 KB gzip); `validate --base main` grün; `e2e-sw` 16/16; `e2e-design` grün; Screenshots `#/packs` de/en, hell/dunkel, 360/390 px

## Kurzfassung
Neue Ansicht `#/packs` (Mehr → „Kurse und Pakete“): gespeicherte Packs mit Art, Version, Größe, Zustand; Entfernen (nicht für Packs in Benutzung), „N Pakete aktualisieren“, „Alles für offline herunterladen (Größe)“, Schalter „Pakete automatisch aktualisieren“. Beim Start aktualisiert die App installierte Packs im Hintergrund und löscht alte Versionen aus `flla-packs`. Die App kennt jetzt ihre eigene Version (Build stempelt sie in `app.config.json`), damit die `minApp`-Regel wirkt.

## Geändert
- `src/core/pack-store.js` (neu) – `packKey`, `inventory` (current/update/needsApp/gone), `stalePaths`, `updateFiles`, `offlineFiles`, `packBytes`, `PACK_CACHE`; Tests `test/core/pack-store.test.mjs`
- `src/ui/pack-store.js` (neu) – Cache-Zugriff: `cachedPaths`, `removePaths`, `downloadFiles` (SHA-256 via `loadAsset`, nacheinander), `updatePacks`
- `src/ui/views/packs.js` (neu) – Ansicht; `views/index.js` Route + Eintrag in „Mehr“
- `src/app.js` – `appVersionOf(config, registry)`, `autoUpdatePacks()` nach dem ersten Render; bei `needsApp` App-Update-Prüfung
- `src/core/settings.js` – `autoUpdatePacks` (Standard an); `core/device-data.js` nutzt `PACK_CACHE`
- `scripts/lib/build.mjs` `stampConfig` + `build/build.mjs` stempelt `version` in `app.config.json`; Tests
- `packs/ui/en.yaml`, `de.yaml` 1.11.0 – 19 neue `packs.*`-Keys; `src/styles/base.css` `.pack-*`
- `docs/ARCHITECTURE.md` D47, §5.7 Verweis

## Entscheidungen
- Installiert = was in `flla-packs` liegt, keine IndexedDB-Metadaten (`packs`-Store bleibt leer) → D47
- Alte Version erst löschen, wenn die neue gespeichert ist; braucht die neue eine neuere App, bleibt die alte → D47
- App-Version aus gestempelter `app.config.json` statt `registry.app.version` (vorher hielt sich eine alte App mit neuer Registry für neu) → D47

## Offen
- Kein E2E für Hintergrund-Update/Aufräumen (nur Core-Tests + Klick-Screenshot „Alles herunterladen“).
- Beim Start kann das Sprach-Pack des Kurses doppelt geladen werden (View + `updatePacks`, falls der SW es noch nicht gespeichert hat). Klein, aber messbar.
- Registry-Text `changes` erscheint noch nirgends (§6 Toast); kein Badge „2 Updates“ bei ausgeschaltetem Auto-Update, nur in `#/packs`.
- Eine alte App kann ein inkompatibles Pack trotzdem laden, wenn sie es über die Registry findet (nur UI-Sprache/Design-Wahl/Kursliste filtern `isCompatible`).

## Nächster Schritt
E2E-Check für Pack-Update (altes Pack in `flla-packs` legen, Start, prüfen dass neu gespeichert und alt gelöscht) – Erweiterung von `agent/e2e-sw.mjs`.

## Hinweise für die nächste Session
- Ansicht ansehen: `npm run build && npm run shot -- '#/packs' --root _site --click '.pack-actions .button.secondary'` (füllt den Cache).
- Pack-Schlüssel = Ordner + id (`designs/es`), nicht `kind:id` wie in `pack-cache.js`.
- `app.config.json` in `src/` hat absichtlich keine `version`; Dev-Server fällt auf `registry.app.version` zurück.
