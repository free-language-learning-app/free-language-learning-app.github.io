# Session 2026-12-15-12-app-shell – App-Shell

**Auftrag:** App-Shell bauen, damit der erste Deploy (v0.1.0) etwas zeigt: `index.html` mit CSP + Trusted Types,
Router, `t()`, Theme; dazu ein Compiler, der UI- und Design-Packs als JSON + Registry ausliefert.
**Quelle:** Nutzerauftrag (zusammen mit PR #1 und Release v0.1.0)

## Umfang
- Drin: Pack-Compiler (ui + designs) + `packs/index.json` in Build und Dev-Server; `core/i18n.js`,
  `core/design.js`; `ui/` (el, Router, Theme, Pack-Loader mit SHA-256-Prüfung, Views); Styles.
- Nicht drin: `sw.js`/Offline, Manifest + PNG-Icons, Sprach-Packs/Lernen, Storage (→ STATUS).

## Plan
1. `scripts/lib/compile.mjs` + Tests, Build und Dev-Server anbinden
2. `src/core` (i18n, design) + Tests, dann `src/ui` + `index.html` + Styles
3. `npm run check`, Sichtprüfung per Dev-Server, dann Skill `session-end`
