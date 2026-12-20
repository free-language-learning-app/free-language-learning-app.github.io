# Ergebnis – Session 2026-12-20-35-skills-modellwahl – Skills auf Neon Medium / Helium aufteilen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Lint ok, 337/337 Tests, 8 Packs valide, Build & Budgets ok)

## Kurzfassung

Alle 6 Skills unter `.claude/skills/*/SKILL.md` sowie `AGENTS.md` wurden nach Option 2 für Antigravity angepasst: Der Haupt-Agent läuft auf `Gemini Neon (Medium)` für wichtige Aufgaben (Architektur, Code, Reviews, Releases), während Routine-Skills und einfache Recherchen per `invoke_subagent` an `Gemini Helium (Medium)` delegiert werden.

## Geändert

- `.claude/skills/session-start/SKILL.md` – Antigravity-Delegation an `Gemini Helium (Medium)` ergänzt
- `.claude/skills/session-end/SKILL.md` – Antigravity-Delegation für Routine-Abschluss an `Gemini Helium (Medium)` ergänzt
- `.claude/skills/new-pack/SKILL.md` – Routine-Packarbeit an `Gemini Helium (Medium)`, Grammatik/Design auf `Gemini Neon (Medium)`
- `.claude/skills/frontend/SKILL.md` – Haupt-Agent `Gemini Neon (Medium)`, reine Lookups optional `Gemini Helium (Medium)`
- `.claude/skills/review/SKILL.md` – Review auf `Gemini Neon (Medium)`, Diff-Sammlung optional `Gemini Helium (Medium)`
- `.claude/skills/release/SKILL.md` – Release fest auf Haupt-Agent `Gemini Neon (Medium)`
- `AGENTS.md` – `Every session` und Skill-Tabelle um die Antigravity-Modellaufteilung ergänzt

## Entscheidungen

- Modellsteuerung in Antigravity über `invoke_subagent`-Anweisungen statt Frontmatter – `SKILL.md` unterstützt in Antigravity nur `name` und `description`; Claude-Code-Frontmatter (`context: fork` / `agent: session-prep`) bleibt unverändert kompatibel.

## Offen

- Commit der Änderungen (erst nach Nutzerfreigabe; enthält auch uncommittete Dateien aus Session 34: `docs/IDEEN.md`, `docs/STATUS.md`, `tmp/agents/sessions/`).

## Nächster Schritt

Uncommittete Änderungen prüfen/committen oder nächste offene Aufgabe aus `docs/STATUS.md` starten.

## Hinweise für die nächste Session

- In Antigravity akzeptiert `invoke_subagent` explizit `Model: "Gemini Neon (Medium)"` und `Model: "Gemini Helium (Medium)"`.
- Die Modellaufteilung in den Skills ist eine Prompt-Konvention (kein harter Plattform-Zwang); bei Routine-Skills wie `session-start`/`session-end` direkt `invoke_subagent` mit `Model: "Gemini Helium (Medium)"` nutzen.
