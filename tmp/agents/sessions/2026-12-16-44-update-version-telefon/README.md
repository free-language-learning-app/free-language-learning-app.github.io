# Session 2026-12-16-44-update-version-telefon – Update auf dem Telefon kommt nicht an

**Auftrag:** Warum zeigt das Telefon weiterhin 0.31.0 als aktuell, obwohl das Repo bei 0.36.7 ist? Ursache finden, Fix oder klare Maßnahme vorschlagen.
**Quelle:** Nutzerauftrag (Session-Start, Bug-Meldung)

## Umfang
- Drin: Deploy-Pfad prüfen (Pages-Workflow, Tag-Trigger `v*`, Release v0.31.0 vs. Commits danach), `app.config.json`/`VERSION` im Build, `sw.js` (Cache-Name, Update-Prüfung nur beim Start, D28), About-Anzeige.
- Nicht drin: Änderungen an Repo-Einstellungen oder Tags/Deploys (gehört dem Maintainer bzw. Skill `release`); Push nur nach Rückfrage.

## Plan
1. Hypothese prüfen: Pages wird nur bei Tag `v*` deployt (D37); seit v0.31.0 gibt es offenbar keinen neuen Tag/Release, also liegt auf Pages noch 0.31.0 (`git tag`, `gh release list`, Pages-Workflow lesen).
2. Falls bestätigt: Ursache dokumentieren; Maßnahme (Tag/Release per Skill `release`, nach Zustimmung) vorschlagen.
3. Falls nicht: `sw.js`/Cache-Version und About-Logik prüfen, E2E `node scripts/agent/e2e-sw.mjs` nach `npm run build`.
4. `npm run check` bei Codeänderungen, dann Skill `session-end`.
