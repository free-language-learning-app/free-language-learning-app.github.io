# Session 2026-12-16-21-release-erste-version – Release erste lernbare Version

**Auftrag:** Erste lernbare Version als Release vorbereiten: Version nach D25 (feat → Minor), CHANGELOG-Abschnitt, Release-Notizen, `npm run check` grün. Tag und Deploy nur nach Freigabe.
**Quelle:** Nutzerauftrag (Koordinator: „Release of the first learnable version“)

## Umfang
- Drin: Skill `release` (Stand prüfen, Version, CHANGELOG, Tag-Vorbereitung), `npm run check`, Release-Notizen via `scripts/build/release-notes.mjs`
- Nicht drin: Tag-Push, Deploy, `gh`-Schreibaktionen, Push (nur nach Rückfrage beim Maintainer); Branch `feat/service-worker` ist noch nicht gepusht

## Plan
1. Offene Commits und Version prüfen (`bump-version.mjs --dry-run`), CHANGELOG-Abschnitt schreiben
2. Blocker prüfen: Wartet-auf-Maintainer-Punkte (Q1 short_name, Repo-Einstellungen) als Hinweis im Release
3. `npm run check`, dann Skill `session-end` (ERGEBNIS, STATUS)
