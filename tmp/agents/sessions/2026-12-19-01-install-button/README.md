# Session 2026-12-19-01-install-button – Install-Button

**Auftrag:** Install-Button `ui/install.js` nach ARCHITECTURE §13: `beforeinstallprompt` wo möglich,
sonst Anleitungs-Sheet (iOS, Safari macOS, Firefox Android, Firefox Desktop-Hinweis).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Plattform-Erkennung als reine Logik in `core/install.js` + Tests, Button + `<dialog>`-Sheet,
  `appinstalled` / „Schon installiert“ (in Settings gespeichert), UI-Texte en + de, CSS.
- Nicht drin: Store-Builds (PWABuilder/TWA).

## Plan
1. `core/install.js` (`installMethod`) + Tests
2. `ui/install.js`, Einbau in „Mehr“, Settings-Feld `installHidden`
3. `npm run check`, E2E, Screenshot, dann Skill `session-end`
