# Ergebnis – Session 2026-12-19-15 – Install-Knopf Android Fix

**Status:** 🟡 teilweise (Code fertig, Handprüfung auf Android nach Release offen)  ·  **Prüfung:** `npm run check`: grün (323 Tests), `e2e-sw.mjs` grün

## Kurzfassung
Handprüfung (Chrome Android, v0.75.0): Knopf verschwindet nach Installation nicht, ist immer sichtbar. Ursache: Der `beforeinstallprompt`-Handler setzte `installed = false` zurück; Chrome Android feuert das Event nach der Installation erneut. Jetzt gilt eine vom Browser bestätigte Installation in der Sitzung fest und schlägt das Event (D82).

## Geändert
- `src/core/install.js` – `installMethod({ detected })`: bestätigte Installation → `"none"`, vor `canPrompt`
- `src/ui/install.js` – `installed` bleibt true; `confirmInstalled()` bei `appinstalled`, akzeptiertem Prompt (`userChoice.outcome`) und `getInstalledRelatedApps` (speichert erneut, falls ein Event den Flag gelöscht hat); BIP löscht den gespeicherten Flag nur ohne Bestätigung
- `test/core/install.test.mjs` – Test „confirmed beats beforeinstallprompt“
- `docs/ARCHITECTURE.md` – D82
- `CHECKLISTE-ANDROID.md` (neu, hier) – ohne Firefox und ohne ¡Vamos!-Import; alte Checkliste (Session 13) mit ✗ 2/4 markiert

## Entscheidungen
- Gespeicherter Flag (früherer Besuch) weicht dem Event weiter (Deinstallation, D78). Bestätigung in der Sitzung nicht. → D82

## Offen
- Punkt 4 (Tab neu laden bei installierter App) hängt an `getInstalledRelatedApps`: klappt nur bei echter WebAPK. Legt Chrome nur eine Verknüpfung an, sieht die App keinen Unterschied zu „nicht installiert“ → Knopf bleibt. Checkliste Punkt 3 klärt das.
- Release nötig, damit der Maintainer prüfen kann.

## Nächster Schritt
Nach dem nächsten Release: Maintainer prüft `CHECKLISTE-ANDROID.md` (dieser Ordner).

## Hinweise für die nächste Session
- Maintainer hat **kein Firefox** auf Android: keine Firefox-Handprüfung mehr anfordern. **Kein ¡Vamos!-Import** prüfen lassen.
- `related_applications` darf relativ sein (Chrome-Doku: „path (can be relative)“ für die Prüfung im eigenen Scope).
- Install-Zustand ist nicht im E2E: BIP/appinstalled lassen sich in Headless-Chrome nicht echt auslösen.
