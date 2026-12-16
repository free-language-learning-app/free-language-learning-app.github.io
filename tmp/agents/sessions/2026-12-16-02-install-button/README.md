# Session 2026-12-16-02-install-button – Install-Button

**Auftrag:** Install-Button `ui/install.js` nach §13 (beforeinstallprompt, Anleitungen iOS/macOS/Firefox).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Erkennung (core), Button im Header, Zeile in „Mehr“, Anleitungs-Dialog, Texte en/de.
- Nicht drin: Microsoft Store / Play (TWA), Statistik zu Installationen.

## Plan
1. `core/install.js` + Tests, Setting `installed`
2. `ui/install.js`, Shell/More/app.js verdrahten, CSS, UI-Texte
3. `npm run check`, Screenshots, E2E, dann Skill `session-end`
