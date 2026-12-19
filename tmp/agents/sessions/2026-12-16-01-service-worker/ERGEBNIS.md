# Ergebnis – Session 2026-12-16-01-service-worker – Service Worker und Update-Flow

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 76 Tests; `node scripts/agent/e2e-sw.mjs` 12/12 grün

## Kurzfassung
Die App läuft jetzt offline: `sw.js` precacht beim Install die ganze Shell (SHA-256-geprüft, alles oder nichts)
und hält Packs in `flla-packs`. Neue Versionen warten; ein Toast (oder About → „Nach Updates suchen“) lädt neu.
Trusted-Types-Pfad und Pfad ohne Trusted Types sind per E2E geprüft.

## Geändert
- `src/sw.js` – neu: Precache, Shell cache-first, Registry network-first, Pack-Dateien cache-first mit Hash-Präfix-Prüfung, `SKIP_WAITING`, `CACHE_PACKS`; alles andere unberührt (D19)
- `src/ui/pwa.js` – neu: Registrierung (`flla-sw`-Policy nur wenn `trustedTypes`), Checks bei Sichtbarkeit + 30 min, `checkForUpdate`, `applyUpdate`, `cachePacks`
- `src/ui/toast.js` – neu: Update-Toast außerhalb von `#app` (`role=status`)
- `src/app.js` – verdrahtet; Toast ohne Re-Render (Lernende bleiben in der View)
- `src/ui/views/index.js` – About: Button „Nach Updates suchen“ mit Statuszeile
- `src/styles/base.css` – `.button`, `.toast` (über der Tab-Leiste, Desktop unten)
- `packs/ui/en.yaml`, `de.yaml` – 4 Keys `about.checkUpdates|checking|upToDate|updateFailed`, Version 1.2.0
- `test/sw/sw.test.mjs` – 10 Tests, sw.js in `node:vm` mit Fake-Caches/-Fetch (gestempelt über `stampServiceWorker`)
- `scripts/agent/e2e-sw.mjs` – neu: E2E über CDP; `scripts/lib/browser.mjs` – `findBrowser` (aus render-svg herausgezogen) + Test
- `scripts/INDEX.md`, `docs/ARCHITECTURE.md` (D27), `docs/ROADMAP.md`, `CHANGELOG.md`

## Entscheidungen
- sw.js bleibt klassisches Script ohne Imports – Modul-SW nicht überall verfügbar
- Packs des Erstbesuchs (vor SW-Kontrolle geladen) meldet die Seite per `CACHE_PACKS`; der SW cacht nur `packs/index.json` und gehashte Pack-Pfade → D27
- SW speichert Pack-Dateien nur, wenn SHA-256 zum 8-Hex-Präfix im Namen passt (sonst bliebe eine kaputte Datei ewig im Cache); die volle Prüfung macht weiter die Seite
- Unstempelter Dev-SW (`VERSION "dev"`) fängt keine Shell-Requests ab – Dev-Server bleibt live
- `clients.claim()` beim Activate: erste Installation kontrolliert die Seite sofort (nötig für `CACHE_PACKS`)

## Offen
- Alte Pack-Versionen in `flla-packs` werden nie gelöscht → mit Pack-Manager/Updater (§5.7, §6)
- Pack-Download-Retry nach 404 (Registry neu holen) gibt es nur beim Start (`IntegrityError`), nicht im Updater
- Echter Test in Firefox/Safari fehlt (E2E emuliert „ohne Trusted Types“ in Chrome)
- Pfeil in „← Zurück“ bei RTL (aus Session 12)

## Nächster Schritt
STATUS Aufgabe 1: Manifest + PNG-Icons (`scripts/build/icons.mjs`), danach `npm run shot`.

## Hinweise für die nächste Session
- `npm run build && node scripts/agent/e2e-sw.mjs` nach jeder Änderung an sw.js, ui/pwa.js oder der CSP. Arbeitet auf `tmp/e2e-site`, Ports 8766/8866/8867
- `--disable-blink-features=TrustedDOMTypes` schaltet Trusted Types in Chrome NICHT ab; das Script entfernt stattdessen die CSP-Direktiven in der Kopie (+ Precache-Hash nachziehen) und blendet `trustedTypes` per `addScriptToEvaluateOnNewDocument` aus
- Ohne TT-API, aber mit erzwungener CSP würde `register('./sw.js')` werfen – nur zusammen emulieren
- SW-Unit-Tests: Fake-`fetch` bekommt auch Plain-Objects (`event.request` im Test), daher `input.url ?? input`
- Update-Toast nie per Re-Render zeigen: `render()` baut die Shell neu und wirft aus der laufenden Übung
