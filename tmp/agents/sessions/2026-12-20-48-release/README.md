# Session 2026-12-20-48-release – Release v0.112.0

**Auftrag:** Release `v0.112.0` gemäß Skill `release` vorbereiten, prüfen, taggen, pushen und das Deployment überprüfen.
**Quelle:** Nutzerauftrag (`/release`)

## Umfang
- Drin: Changelog & Links für `v0.112.0`, `npm run check`, ggf. Build/E2E-Prüfungen, Tag & Push via `release-push.mjs`, Deployment-Check.
- Nicht drin: Neue Features oder Pack-Inhalte außerhalb des Releases (bleiben in STATUS als nächste Aufgaben).

## Plan
1. Skill `release` lesen und aktuellen Stand (Version, Git-Log seit letztem Tag, `CHANGELOG.md`) prüfen.
2. Release-Vorbereitung (`CHANGELOG.md` + Links, `npm run check`, E2E-Checks nach Bedarf).
3. Commit, Tag & Push via `node scripts/agent/release-push.mjs`, dann Skill `session-end`.
