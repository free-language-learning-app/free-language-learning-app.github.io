# Ergebnis – Session 2026-12-17-26-release-v0-63-0 – Release v0.63.0 + Fix v0.63.1

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Build, SBOM, alle Budgets §15)

## Kurzfassung
App-Release v0.63.0 mit dem Fix „Install-Knopf verschwindet, wenn die App schon installiert ist“ (D78). Tag gepusht, Pages-Deploy live, GitHub-Release mit SBOM.

## Geändert
- Fix v0.63.1 (Maintainer: „installieren klappt nicht mehr auf Android“): gespeichertes `installed` (seit D78 auch beim Start als App gesetzt) blieb nach Deinstallation stehen, da App und Chrome-Tab auf Android denselben Speicher teilen → `installMethod` gab „none“ trotz `beforeinstallprompt`. Jetzt: `canPrompt` vor `installed` (`core/install.js`), `beforeinstallprompt` löscht das veraltete Flag (`onUninstalled` in `ui/install.js`/`app.js`, erst wenn `state` da ist). Test ergänzt. Release v0.63.1 live (Run 50088627989), GitHub-Release mit SBOM.
- `CHANGELOG.md` – „Unreleased“ → `## [0.63.0] – 2026-12-17`, neues leeres „Unreleased“
- Commit `chore(release): v0.63.0`, Tag `v0.63.0` (via `release-push.mjs`)

## Entscheidungen
- Version wie vorhanden getaggt (0.63.0, vom Hook gehoben), kein Extra-Bump.
- README/README.de.md seit v0.61.0 unverändert → kein Sync nötig. ROADMAP: nichts abzuhaken.

## Offen
- Handprüfung: About zeigt 0.63.0, installierte Instanz zeigt Update-Toast.
- Install-Knopf auf Android gegenprüfen (v0.63.1): nach Deinstallation muss der Knopf im Chrome-Tab wieder erscheinen.

## Nächster Schritt
Handprüfungen v0.63.0 + Install-Knopf Android, dann nächste Übungsart (Hören) laut STATUS.

## Hinweise für die nächste Session
- `release-push.mjs` meldete „ok: 0.63.0 is live“ (Run 50083719956); `gh release view v0.63.0` listet `sbom.cdx.json` (~1 min nach Deploy).
- Gespeichertes `settings.installed` ist nur ein Notbehelf für Browser ohne Signal (Safari, Firefox); Chromium-Signale (`beforeinstallprompt`, `getInstalledRelatedApps`) haben Vorrang.
