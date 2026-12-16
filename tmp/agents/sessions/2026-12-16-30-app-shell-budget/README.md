# Session 2026-12-16-30-app-shell-budget – App-Shell-Budget entlasten

**Auftrag:** App-Shell unter das Budget von 60 KB gzip bringen (aktuell 61,2 KB, `npm run size` und `check` rot), vorzugsweise Views per dynamischem Import laden.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Messen (`npm run size`, Budgets in ARCHITECTURE §15 via `scripts/lib/size.mjs`), Views in `src/ui/views/` per `import()` nachladen, Router/Service-Worker-Precache prüfen, `check` grün.
- Nicht drin: neue Views oder Features, Wortlisten (Nr. 2), ¡Vamos!-Export (Nr. 3).

## Plan
1. Größte Module der Shell messen, Kandidaten für Lazy-Load festlegen (Views vor Core).
2. Views per dynamischem Import im Router laden, Precache-Liste und Budgets prüfen.
3. `npm run check`, bei Shell-Änderung zusätzlich `npm run build && node scripts/agent/e2e-sw.mjs`, dann Skill `session-end`.

## Hinweise
- Arbeitsbaum enthält uncommittete Abschluss-Doku von Session 29 (ERGEBNIS, INDEX, STATUS, ROADMAP, ARCHITECTURE D50): nicht anfassen.
