# Session 2026-12-16-01-service-worker – Service Worker und Update-Flow

**Auftrag:** `sw.js` mit Precache (Marker D22), versionierten Caches, `updateViaCache: 'none'`, Update-Toast und Trusted-Types-Policy `flla-sw`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `src/sw.js`, `ui/pwa.js`, Toast, „Nach Updates suchen“ in About, Pack-Cache `flla-packs`, Tests, E2E
- Nicht drin: Manifest/Icons, Storage, Pack-Updater (Aufgaben 2–4)

## Plan
1. sw.js + Unit-Tests (vm-Sandbox)
2. Registrierung, Toast, About-Button, UI-Texte en/de
3. E2E in headless Chrome, `npm run check`, dann Skill `session-end`
