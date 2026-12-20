# Ergebnis – Session 2026-12-20-15 – Release v0.91.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (exit 0, alle Budgets ok)

## Kurzfassung

App-Release v0.91.0: CHANGELOG „Unreleased“ datiert, Commit `chore(release): v0.91.0`, Tag `v0.91.0`,
gepusht mit `release-push.mjs`. Pages-Deploy (Run 50607443726) live („ok: 0.91.0 is live“),
GitHub-Release mit `sbom.cdx.json`. Enthält den frecheren Maskottchen-Ton und die Stimmungen `party`/`smug` (D90).

## Geändert

- `CHANGELOG.md` – Abschnitt `[0.91.0] – 2026-12-20`; Vergleichs-Links unten erst im Session-End-Commit nachgetragen
- `docs/ROADMAP.md` – Release v0.91.0 abgehakt

## Entscheidungen

- Kein abweichender Versionssprung – 0.91.0 kam aus den Commits (D25).
- README.de.md nicht angefasst – README.md seit v0.89.0 unverändert.

## Offen

- Maintainer: About zeigt 0.91.0, Update-Toast in der installierten App; Stimmungen `party`/`smug` auf Chrome Android ansehen.
- `tmp/agents/sessions/2026-12-20-14-franzoesisch-paket/` liegt unversioniert da (andere Session?) – nicht angefasst.

## Nächster Schritt

STATUS „Nächste Aufgaben“ 1 (Thema „Schimpfwörter“).

## Hinweise für die nächste Session

- CHANGELOG-Links unten (`[Unreleased]`, `[x.y.z]`) **vor** dem Release-Commit mitziehen – zum dritten Mal vergessen. Der Skill `release` sollte das als eigenen Schritt nennen.
- `release-push.mjs` lief ohne Nacharbeit durch; `gh release view` zeigte die SBOM nach ~60 s.
