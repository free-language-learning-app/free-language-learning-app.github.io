# Ergebnis – Session 2026-12-20-24-antigravity-skills-konfiguration – Antigravity-Skill-Konfiguration

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Biome 0 Fehler, 337/337 Tests, 8 Packs valide, Build ok)

## Kurzfassung

Antigravity entdeckt jetzt alle bestehenden Skills aus `.claude/skills/` direkt über `.agents/skills.json` ohne Dateiduplikation oder Symlinks. `AGENTS.md`, `session-start/SKILL.md` und `docs/ARCHITECTURE.md` wurden entsprechend ergänzt, sodass Claude Code und Antigravity dieselbe Konfiguration teilen.

## Geändert

- `.agents/skills.json` – neu angelegt, registriert `.claude/skills` für Antigravity-Skill-Discovery
- `AGENTS.md` – Abschnitt „Every session“ für Claude Code und Antigravity vereinheitlicht
- `.claude/skills/session-start/SKILL.md` – `$ARGUMENTS`-Hinweis und Direkt-Ausführung ohne Fork ergänzt (Claude-Code-Frontmatter unverändert)
- `docs/ARCHITECTURE.md` – `.agents/skills.json` in der Verzeichnisübersicht ergänzt

## Entscheidungen

- `.agents/skills.json` statt Kopien oder Symlinks – eine einzige Quelle in `.claude/skills/`, plattformunabhängig (macOS/Linux/Windows) und relative Links (`rules.md`, `checklist.md`) bleiben intakt.

## Offen

- Keine. Die neuen Skills sind in Antigravity ab dem nächsten Session-Start automatisch sichtbar.

## Nächster Schritt

Erste offene Aufgabe aus `docs/STATUS.md` (`tr.fr` im de-Pack für A2).

## Hinweise für die nächste Session

- Antigravity lädt `AGENTS.md` automatisch als Regel und entdeckt `.claude/skills/*/SKILL.md` über `.agents/skills.json`.
