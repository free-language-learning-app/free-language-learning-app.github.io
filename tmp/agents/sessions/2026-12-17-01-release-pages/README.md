# Session 2026-12-17-01-release-pages – Release-Skill: v0.40.0 nicht auf GitHub Pages

**Auftrag:** Ursache finden, warum der Release-Skill die aktuelle Version v0.40.0 nicht auf GitHub Pages ladbar gemacht hat; Skill `release` und/oder Deploy reparieren.
**Quelle:** Nutzerauftrag (Koordinator-Session)

## Umfang
- Drin: Tag-/Deploy-Kette prüfen (`v0.40.0` lokal vorhanden, auf origin nicht – `git ls-remote --tags origin` zeigt nur bis v0.36.7); Skill `release` und `pages.yml` auf Lücke prüfen; Fix in Skill/Doku.
- Nicht drin: Tag-Push selbst und Deploy ohne Zustimmung des Maintainers (sichtbar außerhalb des Repos, Skill verlangt Rückfrage).

## Plan
1. Ursache: Tag v0.40.0 vs. `.claude/skills/release/SKILL.md` (Schritt Tag-Push) und `.github/workflows/pages.yml` (Trigger `v*`, Environment `github-pages`).
2. Skill/Workflow so korrigieren, dass Tag-Push + Verifikation (`git ls-remote --tags origin`, live `app.config.json`) nicht übersprungen wird.
3. `npm run check`, dann Skill `session-end`. Tag-Push nur nach Rückfrage.
