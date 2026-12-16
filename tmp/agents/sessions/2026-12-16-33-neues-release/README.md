# Session 2026-12-16-33-neues-release – Neues Release

**Auftrag:** Neues Release vorbereiten (Skill `release`: Versionsbump, CHANGELOG, `npm run check`, Tag und Deploy nur nach Rückfrage). Zusätzlich offene Maintainer-Entscheidungen auflisten.
**Quelle:** Nutzerauftrag („mach ein neues Release“, „Welche Entscheidungen sind noch offen?“)

## Umfang
- Drin: Release-Stand seit v0.20.0 prüfen (Commits D53, Spanish-Kategorien, Migrationen); CHANGELOG-Abschnitt; Versionsstand; `npm run check`; Liste offener Entscheidungen aus STATUS „Wartet auf den Maintainer“ und ARCHITECTURE §19 (Q1, Q3, Q5, Q6).
- Nicht drin: Tag `v*`, Push und Deploy ohne ausdrückliche Freigabe des Maintainers; ¡Vamos!/Cheerio!-Export (eigene Repos, STATUS Nr. 1); E2E für geteiltes Pack (STATUS Nr. 2, erst wenn ein Sprach-Pack wirklich geteilt wird).

## Plan
1. Release-Skill lesen, `scripts/INDEX.md` (Zeilen `bump-version`, `release-notes`) nutzen; Stand seit letztem Tag `v0.20.0` prüfen (`git log v0.20.0..HEAD --oneline`).
2. CHANGELOG-Abschnitt schreiben, Version gemäß SemVer festlegen (Hook bumpt pro Commit, kein Hand-Bump).
3. `npm run check`; Ergebnis dem Maintainer melden, Tag/Push/Deploy erst nach Freigabe.
4. Offene Entscheidungen auflisten: Q1 short_name, Q3 Content-Lizenz, Q5 Analytics, Q6 Maintainer-Handle, Repo-Kurzbeschreibung + Topics, Install-Anleitungen und Wischen auf echten Geräten.
5. Skill `session-end` vor dem Commit.
