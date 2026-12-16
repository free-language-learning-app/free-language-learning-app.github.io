# Session 2026-12-16-37-default-design-humor – default-Design Humor-Texte

**Auftrag:** Im default-Design die Humor-Texte `cheers` und `comfort` für en und de ergänzen und die Pack-Version heben (ROADMAP Phase 4, Humor).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 und 2 warten auf Maintainer bzw. ein geteiltes Pack > 250 KB).

## Umfang
- Drin: `packs/designs/default` (Humor-Keys für en + de), ggf. `ui/en` + `ui/de` Keys, Pack-Version anheben, Validate-Lauf.
- Nicht drin: Issue-Templates, CodeQL/Scorecard, ¡Vamos!-Export (Nr. 1, wartet auf Zustimmung).

## Plan
1. Bestehende Humor-Keys im default-Design per Grep finden (`grep -n cheers packs/designs/default`), Stil der Nachbarn übernehmen.
2. `cheers` und `comfort` für en und de ergänzen, `t()`-Keys in `packs/ui/en.yaml` und `de.yaml` anhängen.
3. Pack-Version heben (minor), `npm run validate -- --base main`.
4. `npm run check`, dann Skill `session-end`.
