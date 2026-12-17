# Ergebnis – Session 2026-12-17-01 – Release nicht auf Pages

**Status:** ✅ fertig (Push wartet auf Zustimmung)  ·  **Prüfung:** `npm run check` grün, 308 Tests

## Kurzfassung
v0.40.0 war nicht live, weil der Tag `v0.40.0` nur lokal lag (kein `pages.yml`-Run, live 0.36.7) – derselbe Fehler wie v0.36.7 in Session 44. Die Prosa-Anweisung im Release-Skill reichte nicht. Jetzt pusht ein Script main + Tag und prüft bis zur Live-Version; der Session-Start warnt bei liegengebliebenem Tag.

## Geändert
- `scripts/agent/release-push.mjs` – neu: push main, dann Tag separat, `ls-remote`-Prüfung, wartet auf pages.yml-Run und live `app.config.json`; exit 1 bei Lücke; `--tag`, `--dry-run`, `--no-watch`, `--timeout`
- `.claude/skills/release/SKILL.md` – Schritt 4/5: nur noch das Script, nie `git push` von Hand
- `scripts/agent/context.mjs` – Warnung „Tag vX nur lokal“, wenn neuester `v*`-Tag nicht auf origin
- `scripts/INDEX.md` – Zeile für `release-push.mjs`

## Entscheidungen
- Script statt Prosa – zweimal derselbe vergessene Schritt; ein Exit-Code lässt sich nicht überlesen. Keine D-Nummer (nur Werkzeug, D20 bleibt).

## Offen
- Tag `v0.40.0` pushen: `node scripts/agent/release-push.mjs --tag v0.40.0` (nach Zustimmung; braucht sauberen Baum auf main)

## Nächster Schritt
Nach Zustimmung `release-push.mjs --tag v0.40.0` laufen lassen, bis „ok: 0.40.0 is live“.

## Hinweise für die nächste Session
- Release-Push nur über `node scripts/agent/release-push.mjs`; `--dry-run` prüft Vorbedingungen ohne Push.
- `--tag` erlaubt einen älteren Tag, der auf main liegt (nach weiteren Commits). Ohne `--tag` muss der Tag auf HEAD stehen.
- Live-Check: Pages-CDN braucht etwas; das Script pollt bis `--timeout` (15 min).
