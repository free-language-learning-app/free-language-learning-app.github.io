# Session 2026-12-16-24-e2e-pack-update – E2E Pack-Update

**Auftrag:** E2E-Test für Pack-Updates: altes Pack liegt in `flla-packs`, App-Start lädt die neue Version, neue Version ist gespeichert, alte gelöscht. Doppel-Download des Kurs-Packs beim Start vermeiden.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Vorgänger: 2026-12-16-23-pack-manager)

## Umfang
- Drin: `scripts/agent/e2e-sw.mjs` um Pack-Update-Fall erweitern; Doppel-Download beim Start (`ui/packs.js`, `core/pack-cache.js`, `ui/pack-store.js`) prüfen und beheben.
- Nicht drin: Phase-3-Seiten (Einstellungen/Datenschutz), Wortlisten.

## Plan
1. Hinweise aus Session 23 lesen: Pack-Schlüssel = Ordner + id; `app.config.json` ohne `version`.
2. Ist-Stand prüfen: wo entsteht der Doppel-Download beim Start.
3. E2E-Fall in `e2e-sw.mjs` ergänzen, Fix, `npm run build && node scripts/agent/e2e-sw.mjs`.
4. `npm run check`, dann Skill `session-end`.
