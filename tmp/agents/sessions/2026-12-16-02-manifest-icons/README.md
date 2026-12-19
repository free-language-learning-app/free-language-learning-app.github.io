# Session 2026-12-16-02-manifest-icons – Manifest und PNG-Icons

**Auftrag:** App installierbar machen: `manifest.webmanifest` (§13) und PNG-Icons aus `logo.svg` (Budget ≤ 20 KB, §15).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `scripts/build/icons.mjs` (`npm run icons`, headless Chrome, PNGs eingecheckt unter `src/icons/`),
  Manifest (id, name, short_name vorläufig nach Q1-Vorschlag, Icons any/maskable, Shortcuts), Links in `index.html`,
  Test: Manifest-Icons existieren, Maße stimmen, PNGs passen zu `logo.svg`
- Nicht drin: `npm run shot` + Manifest-Screenshots, Install-Button (`ui/install.js`) → STATUS

## Plan
1. Icons rendern, Größe messen; ggf. PNG selbst neu komprimieren (zlib, ohne Abhängigkeit)
2. Manifest + index.html + Test
3. `npm run check`, E2E, dann Skill `session-end`
