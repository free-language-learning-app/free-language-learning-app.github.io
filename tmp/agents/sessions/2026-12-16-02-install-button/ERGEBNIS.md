# Ergebnis – Session 2026-12-16-02 – Install-Button

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (98 Tests), `e2e-sw.mjs` 16/16 ✓, Screenshots iPhone/Firefox hell+dunkel

## Kurzfassung
Die App hat einen Install-Button (§13): Chromium installiert mit einem Tipp (`beforeinstallprompt`), Safari iOS/iPadOS,
Safari macOS 17+ und Firefox Android bekommen einen Dialog mit Schritten, Firefox Desktop nur in „Mehr“ einen Offline-Hinweis.
„Schon installiert“ wird als Setting gespeichert; `appinstalled` blendet alles aus.

## Geändert
- `src/core/install.js` (neu) – `installMethod()` aus UA/Standalone/Prompt, `canInstall()`; Tests `test/core/install.test.mjs`
- `src/ui/install.js` (neu) – Prompt merken/abspielen, `<dialog>` mit Schritten, `syncInstallControls()` über `data-install`
- `src/core/settings.js` – Feld `installed` (bool); Tests angepasst
- `src/app.js` – Listener synchron vor `boot()`, `ctx.install`, Sync nach jeder Route
- `src/ui/shell.js`, `src/ui/views/index.js` – Header-Button, Zeile in „Mehr“
- `src/styles/base.css` – `.install-button`, `.row-button`, `.sheet` (Backdrop mit `light-dark()`), `.button.secondary`
- `packs/ui/en.yaml`, `de.yaml` – `install.*`, Version 1.3.0
- `scripts/build/shot.mjs` – `--ua` (unterdrückt beforeinstallprompt) und `--click <selector>`
- ARCHITECTURE §18 D33, ROADMAP, CHANGELOG, scripts/INDEX.md

## Entscheidungen
- Unbekannter Browser → kein Button; Firefox Desktop nur Hinweis in „Mehr“, nicht im Header → D33
- Listener vor dem Öffnen von IndexedDB registrieren, Installiert-Status per Getter → D33

## Offen
- Firefox Desktop: aktuelle Web-App-Unterstützung (Windows „Taskbar Tabs“ ab ~143?) nicht geprüft; Text sagt „kann nicht installieren“.
- Schritte iOS/macOS/Firefox nicht auf echten Geräten geprüft (nur Chromium mit UA-Override).

## Nächster Schritt
STATUS Nr. 1: Compiler für Sprach-/Addon-Packs mit Kategorien.

## Hinweise für die nächste Session
- Dialog ansehen: `npm run shot -- '#/more' --ua '<Safari-UA>' --click '.install-button'` (CHROME aus Playwright setzen).
- Headless Chromium feuert `beforeinstallprompt` auch mit fremdem UA → ohne `--ua` landet ein Klick im echten Prompt (braucht User-Geste, wirft).
- Neue Install-Controls brauchen nur `data-install="button|row"` + `hidden`; `syncInstallControls()` erledigt den Rest.
