# Session 2026-12-16-40-code-scanning-funde – Code-Scanning-Funde

**Auftrag:** Offene CodeQL-Funde abarbeiten: `src/sw.js` `message` nur von eigenen Clients annehmen (js/missing-origin-check); die 15 Funde in `scripts/` beheben oder im Security-Tab begründet schließen. `SECURITY.md` so ergänzen, dass Scorecard „SecurityPolicy“ anerkennt.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3

## Umfang
- Drin: sw.js-Origin-Prüfung, Funde in `scripts/` (file-system-race, bad-code-sanitization, cdp.mjs, svg.mjs, dev-server.mjs), SECURITY.md-Ergänzung
- Nicht drin: Pack-/Design-Themen (Aufgaben 1, 2, 4); Repo-Einstellungen (Maintainer)

## Plan
1. Alerts abrufen: `gh api 'repos/{owner}/{repo}/code-scanning/alerts?state=open'` (nur Felder ansehen, Ausgabe klein halten)
2. sw.js: Client-Prüfung im `message`-Handler; `node scripts/agent/e2e-sw.mjs` nach `npm run build`
3. Funde in `scripts/` beheben oder begründet schließen; SECURITY.md ergänzen
4. `npm run check`, dann Skill `session-end`
