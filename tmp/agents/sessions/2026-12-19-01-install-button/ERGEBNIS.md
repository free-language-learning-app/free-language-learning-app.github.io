# Ergebnis – Session 2026-12-19-01-install-button – Install-Button

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 97 Tests; `e2e-sw.mjs` 16/16 grün; Screenshot iOS-Sheet hell + dunkel

## Kurzfassung
„Mehr“ hat jetzt eine Karte „App installieren“. Chromium-Browser: ein Tipp (`beforeinstallprompt`).
Safari iPhone/iPad, Safari macOS 17+, Firefox Android: Anleitungs-Sheet (`<dialog>`). Firefox Desktop: Hinweis
„läuft offline im Tab“. `appinstalled` oder „Schon installiert“ blendet die Karte dauerhaft aus.

## Geändert
- `src/core/install.js` – `installMethod`, `installSteps`, `canBeInstalled` (rein) + `test/core/install.test.mjs`
- `src/ui/install.js` – Event-Listener, Karte (aktualisiert sich selbst), Sheet mit Fokus-Rückgabe
- `src/app.js` – `watchInstall` vor `boot()`; `src/ui/views/index.js` – Karte in „Mehr“ (mit Cleanup)
- `src/core/settings.js` – neues Feld `installHidden` (bool); Storage-Tests angepasst
- `packs/ui/en.yaml`, `de.yaml` – `install.*`, Version 1.3.0; `src/styles/base.css` – `.sheet`, `.steps`, `.actions`, `.button.secondary`
- `scripts/build/shot.mjs` – `--ua`, `--click`; ARCHITECTURE §13 + D32, ROADMAP, CHANGELOG, scripts/INDEX
- `README.md` – Link zur Web-App (Badge oben + Abschnitt „Get the app“) + `README.de.md` („Zur App“)

## Entscheidungen
- Wartendes `beforeinstallprompt` schlägt den User-Agent; Chromium-Varianten brauchen keine Liste → D32
- Firefox Desktop: nur Hinweis (Taskbar Tabs laut Mozilla Connect unfertig, nur Windows, hinter Pref) → D32
- Karte nur in „Mehr“, kein Banner im Lernen (stört nicht beim Üben) → D32

## Offen
- iPad im Desktop-Modus wird über `maxTouchPoints` erkannt – nicht auf echtem Gerät geprüft.
- Kein E2E für das Sheet (nur Screenshot); Prompt-Flow lässt sich headless nicht klicken (braucht User-Geste).

## Nächster Schritt
STATUS Nr. 1: Compiler für Sprach-/Addon-Packs mit Kategorien und Design-Assets.

## Hinweise für die nächste Session
- **Headless Chrome feuert `beforeinstallprompt`**, sobald die App installierbar ist → Karte zeigt „prompt“.
  Für andere Plattformen: `npm run shot -- '#/more' --ua "<UA>" --click '.install .button'` (unterdrückt das Event).
- `prompt()` per Script ohne User-Geste wirft `NotAllowedError`; die Karte behält dann den Button.
- Backdrop nutzt `color-mix(… var(--ink) 40%, transparent)` – keine Rohfarben in base.css.
