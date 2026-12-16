# Session 2026-12-16-03-compiler-packs – Compiler für Sprach-/Addon-Packs und Design-Assets

**Auftrag:** Der Build kompiliert auch `languages/` und `addons/` (mit Kategorien) sowie Maskottchen und Font eines Designs (§5.6).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Kategorien ins Pack-JSON, Coverage je Lernsprache, Assets mit Hash-Namen + `assets` in der Registry, Tests.
- Nicht drin: Laden/Prüfen der Assets in der App (Font/Maskottchen anzeigen), Bundle je Lernsprache.

## Plan
1. `lib/compile.mjs`: `cardCoverage`, `compileAsset`, `compilePack` mit `categories`/`assets`
2. `build/compile-packs.mjs`: Sprach-/Addon-Ordner und Design-Assets lesen
3. Tests, `npm run check`, dann Skill `session-end`
