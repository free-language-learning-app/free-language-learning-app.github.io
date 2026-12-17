# Session 2026-12-17-25-install-knopf – Install-Knopf bei installierter App

**Auftrag:** Install-Knopf nur anzeigen, wenn keine Installation vorhanden ist (Prüfung beim Aufruf der App). Bug: Android zeigt „Installieren“, obwohl die PWA schon installiert ist. Rückmeldung: Anhören (TTS) klappt auf Android sehr gut, spanische Stimmen passen (spanisch geprüft).
**Quelle:** Nutzerauftrag (Bug-Meldung vom Maintainer, Android-Gerät)

## Umfang
- Drin: Erkennung „bereits installiert“ (display-mode standalone / `navigator.standalone` / `getInstalledRelatedApps` falls vorhanden, ohne Drittanbieter) in `src/core/install.js` bzw. `src/ui/install.js`; Install-Knopf nur bei fehlender Installation; E2E-Prüfung über `e2e-sw.mjs` oder Unit-Test für die Core-Logik.
- Nicht drin: Umbau der Install-Anleitung für iOS/Firefox; Sprachausgabe-Feinheiten (Rückmeldung ist positiv, keine Änderung nötig). Falls Anhören-Rückmeldung Folgearbeit nahelegt, als STATUS-Aufgabe notieren.

## Plan
1. Install-Logik lesen (`src/core/install.js`, `src/ui/install.js`), Erkennung pure in core, DOM in ui.
2. Tests in `test/` (node:test), Knopf bei installierter App ausblenden, Anleitung ebenso.
3. `npm run check`, dann Skill `session-end` (ERGEBNIS, STATUS, INDEX, ROADMAP).
