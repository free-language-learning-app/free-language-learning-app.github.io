# Session 2026-12-16-42-e2e-design-fehler – e2e-design.mjs Fehler klären

**Auftrag:** Die 2 vorbestehenden Fehler in `scripts/agent/e2e-design.mjs` klären (manipulierter Font wird nicht angefragt; „Failed to fetch“). Ergebnis: Ursache benannt, Test grün oder Fehler sauber dokumentiert.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 wartet auf Maintainer, Nr. 2 greift erst bei Sprach-Pack > 250 KB)

## Umfang
- Drin: Ursachenanalyse der zwei Fehler in `e2e-design.mjs`, Fix nur im Test oder in der Font-Logik, falls ein echter Bug vorliegt
- Nicht drin: `confetti`-Anzeige im Design; Entfernen von `test.right` (erst beim nächsten UI-Pack-Bump)

## Plan
1. `node scripts/agent/e2e-design.mjs` laufen lassen (ggf. `export CHROME=…`), Fehlerausgabe auswerten
2. Ursache eingrenzen (CDP Fetch-Interception vs. Service Worker, Font-Ladepfad in `src/core` bzw. `src/ui`)
3. Fix oder Doku; `npm run check`, dann Skill `session-end`
