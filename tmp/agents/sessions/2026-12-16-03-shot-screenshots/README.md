# Session 2026-12-16-03-shot-screenshots – npm run shot + Manifest-Screenshots

**Auftrag:** `npm run shot` für billige visuelle Checks (Route, Breite, hell/dunkel); damit Screenshots
fürs Manifest erzeugen (reicherer Install-Dialog, §13).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `lib/cdp.mjs` (aus e2e-sw herausgelöst), `build/shot.mjs`, `--manifest`-Modus, Manifest-Einträge,
  Test, Budget, nicht precachen
- Nicht drin: Install-Button (`ui/install.js`), Storage

## Plan
1. CDP-Helfer nach `scripts/lib/cdp.mjs`, e2e-sw darauf umstellen
2. `scripts/build/shot.mjs` (Dev-Server, Emulation Breite/Farbschema, PNG, hell+dunkel nebeneinander)
3. `--manifest`: narrow + wide nach `src/screenshots/`, quantisiert; Manifest + Test + Budget
4. `npm run check`, E2E, dann Skill `session-end`
