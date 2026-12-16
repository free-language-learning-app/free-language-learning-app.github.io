# Session 2026-12-16-32-sprach-pack-split – Sprach-Pack-Split vorbereiten

**Auftrag:** Der Compiler teilt Sprach-Packs über 150 KB gzip (§5.6) nach Niveau oder Lernsprache; das de-Pack liegt bei 146,5 KB und die nächste Erweiterung würde das Budget reißen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Maintainer-Entscheidung nicht nötig).

## Umfang
- Drin: Analyse der Budgetgrenze (`lib/size.mjs`, Compiler §5.6), Split-Logik im Compiler, Tests in `test/`, Budget-Check grün, ARCHITECTURE §18 Eintrag (D-Nummer).
- Nicht drin: Inhalte neuer Wortlisten, Änderungen an den alten Apps (Nr. 2 in STATUS).

## Plan
1. Ist-Stand lesen: `md-section.mjs docs/ARCHITECTURE.md "5.6"`, `lib/compile.mjs`, `lib/size.mjs`.
2. Split-Regel (Niveau oder Lernsprache) in Core-nahen Compiler-Code, Tests dazu.
3. `npm run check`, dann Skill `session-end`.
