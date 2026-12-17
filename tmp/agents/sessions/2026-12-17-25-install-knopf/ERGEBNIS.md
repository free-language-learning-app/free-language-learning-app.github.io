# Ergebnis – Session 2026-12-17-25 – Install-Knopf bei installierter App

**Status:** ✅ fertig (Gerätetest offen)  ·  **Prüfung:** `npm run check` grün (378 Tests), `e2e-sw` + `e2e-smoke` grün

## Kurzfassung
Auf Android erschien „Installieren“, obwohl die App installiert war: „installiert“ kam bisher nur aus
`appinstalled` (nur beim Installieren über die App) oder „Bereits installiert“ im Dialog. Jetzt prüft die
App bei jedem Start selbst, ob sie installiert ist.

## Geändert
- `src/ui/install.js` – `detectInstall()`: Anzeigemodus ≠ `browser` (standalone/fullscreen/minimal-ui/window-controls-overlay), `navigator.standalone`, `android-app://`-Referrer → verstecken + Setting `installed` speichern; sonst `navigator.getInstalledRelatedApps()` → nur für die Sitzung verstecken
- `src/app.js` – `boot()` ruft `detectInstall` nach `render()` (Settings geladen, `update()` sicher)
- `src/manifest.webmanifest` – `related_applications: [{ platform: "webapp", url: "manifest.webmanifest" }]`
- `test/scripts/manifest.test.mjs` – Test für `related_applications`, kein `prefer_related_applications`
- `docs/ARCHITECTURE.md` – §13 + D78

## Entscheidungen
- Antwort von `getInstalledRelatedApps()` nicht speichern – nach Deinstallation käme der Knopf sonst nie zurück (→ D78)
- Start als installierte App speichert `installed` – einziges Signal für Firefox/Safari, damit ein späterer Browser-Tab keinen Knopf zeigt

## Offen
- Handprüfung Android: Chrome (installierte App öffnen; danach Browser-Tab → kein Knopf), Firefox Android (App einmal vom Startbildschirm öffnen, dann Tab → kein Knopf)
- Ungeprüfte Annahme: Chrome löst die relative `related_applications`-URL gegen die Manifest-URL auf. Falls nicht: absolute URL nötig (bricht Forks/Previews)
- Nach Deinstallation bei Firefox/Safari bleibt `installed` gespeichert (wie vorher mit „Bereits installiert“)

## Nächster Schritt
Gerätetest auf Android nach dem nächsten Deploy.

## Hinweise für die nächste Session
- E2E unter WSL: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)` vorher setzen, sonst „no Chrome found“
- Rückmeldung Maintainer: Anhören (TTS) auf Android sehr gut, spanische Stimmen passen
