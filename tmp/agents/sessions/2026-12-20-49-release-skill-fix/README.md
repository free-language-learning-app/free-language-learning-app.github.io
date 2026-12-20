# Session 2026-12-20-49-release-skill-fix – Release-Skill & git-commit-Problem reparieren

**Auftrag:** Ursache für den hängengebliebenen Release-Skill und fehlschlagendes `git commit` finden und beheben.
**Quelle:** Nutzerauftrag

## Umfang
- Drin: Ursache analysieren (`ENOSPC` durch geleakte Headless-Chrome-Prozesse/Profile aus `scripts/lib/cdp.mjs`, Release-Skill & `release-push.mjs` auf Hänger/Stolperstellen prüfen), Leck in `cdp.mjs` schließen, Release-Skill & `release-push.mjs` härten.
- Nicht drin: Release `v0.112.0` selbst pushen (erst nach Freigabe / neuem `/release`).

## Plan
1. Geleakte Chrome-/dev-server-Prozesse & `tmp/chrome-profile-*` bereinigen (erledigt: 2,7 GB frei).
2. `scripts/lib/cdp.mjs` (sicheres Beenden + Cleanup bei Exit/Signalen) und `release` Skill / `release-push.mjs` (Timeout/Non-Interactive/Sauberkeits-Check) reparieren.
3. `npm run check` & Tests, dann Skill `session-end`.
