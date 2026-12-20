# Session 2026-12-20-50-release – App-Release

**Auftrag:** App-Release gemäß Skill `release` durchführen (Version/Changelog prüfen, Build & Checks, Tag, Push via `release-push.mjs`, Deploy-Check).
**Quelle:** Nutzerauftrag (`/release`)

## Umfang
- Drin: Release-Prüfung, Checks/E2E, Tag & Push, Deploy-Prüfung für die aktuelle App-Version (`v0.112.0`).
- Nicht drin: Neue Features oder Pack-Inhaltsänderungen.

## Plan
1. `package.json`, `CHANGELOG.md`, `README.md`, `README.de.md` und Git-Stand prüfen (`a7ebfee` hat bereits Release-Prep).
2. `npm run check`, `npm run build` und relevante E2E-Tests ausführen.
3. Release-Tag setzen, via `node scripts/agent/release-push.mjs` pushen und Deploy prüfen; danach Skill `session-end`.
