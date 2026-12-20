# Session 2026-12-20-13-maskottchen-ton – Maskottchen-Texte frecher

**Auftrag:** Design-`texts` (cheers, trost, streak, comeback, greet) beider Designs (`designs/default`, `designs/es`) frecher und witziger auf Lernergebnisse neu schreiben; ggf. mehr Stimmungen in `coach()` (D86). Ton ist durch D84 entschieden.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Maintainer 2026-12-20)

## Umfang
- Drin: Texte beider Designs (de/en, ggf. es), Grenzen laut CONTRIBUTING „No offensive content“ einhalten; Stimmungen in `coach()` nur bei Bedarf; Tests/Pack-Version anheben.
- Nicht drin: Schimpfwort-Thema (STATUS Nr. 2), Lernkarten-Inhalte, Push.

## Plan
1. Ist-Stand der Texte lesen (Grep auf `texts` in `packs/designs/`), Grenzen in CONTRIBUTING prüfen.
2. Neue Texte schreiben, Pack-`version` der Designs heben, `npm run validate`.
3. UI-Smoke bei Stimmungs-Änderung (`npm run build && node scripts/agent/e2e-reactions.mjs`).
4. `npm run check`, dann Skill `session-end`.
