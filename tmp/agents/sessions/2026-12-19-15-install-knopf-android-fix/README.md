# Session 2026-12-19-15-install-knopf-android-fix – Install-Knopf Android

**Auftrag:** Auf Chrome Android verschwindet der Install-Knopf nach der Installation nicht, sondern bleibt sichtbar. Nach Klick auf „Installieren“ und Systemdialog soll der Knopf im Tab verschwinden; nach Deinstallation soll er zurückkommen.
**Quelle:** Nutzerauftrag (Handprüfung CHECKLISTE-ANDROID Punkt 2+4 ✗, Vorgängersession 2026-12-19-13-install-knopf-vamos)

## Umfang
- Drin: `src/ui/install.js` und Start-Prüfung `detectInstall` (D78) auf Chrome-Android-Logik prüfen und korrigieren; Test in `test/` oder E2E-Ergänzung.
- Nicht drin: ¡Vamos!-Import-Prüfung (vom Maintainer nicht gewünscht); Firefox-Android (nicht verfügbar zum Prüfen).

## Plan
1. `appinstalled`-Ereignis und `getInstalledRelatedApps()`/`display-mode`-Abfrage in `src/ui/install.js` und `src/core/install.js` prüfen.
2. Ursache eingrenzen, Fix mit Test (`node --test`, nur Dateien).
3. `npm run check`, dann Skill `session-end`.
