# Session 2026-12-16-43-confetti-anzeige – Confetti aus dem Design anzeigen

**Auftrag:** Den Design-Key `confetti` (Emoji-Liste je Design) sichtbar nutzen, z. B. am Ende einer Lernrunde, oder aus dem Schema nehmen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 wartet auf Maintainer, Nr. 2 Trigger „Pack > 250 KB“ nicht erfüllt).

## Umfang
- Drin: Entscheidung Anzeige vs. Schema-Entfernung; bei Anzeige Core-Logik (Auswahl Emoji) + UI-Anzeige am Rundenende; `test.right` (ungenutzter UI-Key) nur mit ohnehin fälligem UI-Pack-Bump.
- Nicht drin: ¡Vamos!-Export (Maintainer), geteiltes Sprach-Pack-E2E (Trigger fehlt).

## Plan
1. `grep -rn confetti src packs schemas` – Fundstellen: `packs/designs/default/design.yaml:36`, `packs/designs/es/design.yaml:48`.
2. Entscheiden (Umfang klein halten); Logik nach `src/core/`, Test in `test/`.
3. UI-Text über `t()`, CSS nur Tokens, `prefers-reduced-motion` beachten.
4. `npm run check`, dann Skill `session-end`.
