# Session 2026-12-16-11-design-assets – Design-Assets laden

**Auftrag:** Font eines Designs per `FontFace` nach SHA-256-Prüfung laden, Maskottchen per `<img>` zeigen (D16, D34).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `core/design.js` (Asset-URLs prüfen, `--font`), `ui/packs.js` `loadAsset`, `ui/theme.js` Font, `sw.js` cacht Assets, Maskottchen im Leerzustand
- Nicht drin: Maskottchen-Reaktionen, Sticker, eigenes Design mit Font (kein Pack hat eins)

## Plan
1. Core + Tests, 2. UI/App/SW + SW-Test, 3. `npm run check`, e2e-sw, Skill `session-end`
