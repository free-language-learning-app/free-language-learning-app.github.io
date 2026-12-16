# Session 2026-12-16-23-pack-manager – Pack-Manager-Ansicht

**Auftrag:** Phase 3 beginnen: Pack-Manager-Ansicht (installierte Packs, Versionen, Update-Ablauf) laut ROADMAP Phase 3.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Nutzerauftrag „weiter“)

## Umfang
- Drin: Plan und erster Schnitt der Pack-Manager-Ansicht; Logik zuerst in `src/core/`, DOM in `src/ui/`
- Nicht drin: Wortlisten-Import (wartet auf Niveau-Entscheidung des Maintainers)

## Plan
1. ROADMAP Phase 3 und ARCHITECTURE-Abschnitte zu Packs per `md-section.mjs` lesen (nur die nötigen)
2. Bestehende Pack-Ladung prüfen (`ui/packs.js`, `core/pack-cache.js`, `ui/views/`)
3. Core-Logik + `node:test` Tests, dann UI-View mit `t('…')`-Keys (en + de)
4. `npm run check`, dann Skill `session-end`
