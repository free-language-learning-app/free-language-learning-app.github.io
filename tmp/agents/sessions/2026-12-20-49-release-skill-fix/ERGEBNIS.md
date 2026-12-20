# Ergebnis – Session 2026-12-20-49-release-skill-fix – Release-Skill & git-commit-Problem reparieren

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (0 Lint-Fehler / 5 bestehende Warnungen, 375/375 Tests, 8/8 Packs gültig, Build & Budgets grün)

## Kurzfassung
Die Ursache für den hängenden Release-Skill (`2026-12-20-48-release`) und das fehlschlagende `git commit` war `ENOSPC: no space left on device` (nur 116 Mi frei), ausgelöst durch 19 geleakte `tmp/chrome-profile-*`-Ordner (2,7 GB) und verwaiste Headless-Chrome-/dev-server-Prozesse aus `scripts/lib/cdp.mjs`. Die Altlasten wurden bereinigt (2,8 GB frei) und `cdp.mjs`, `release-push.mjs` sowie `.claude/skills/release/SKILL.md` gehärtet.

## Geändert
- `scripts/lib/cdp.mjs` – Cleanup-Registry für Prozess-Exit/SIGINT/SIGTERM ergänzt; `launchChrome().close()` wartet bis 2 s nach SIGTERM, eskaliert zu SIGKILL und löscht das Profil idempotent
- `scripts/agent/release-push.mjs` – `GIT_TERMINAL_PROMPT=0` und Timeouts, Vorab-Check `gh auth status`, `gh run watch` durch zeitbegrenztes Polling (`gh run view --json status,conclusion`) ersetzt
- `.claude/skills/release/SKILL.md` – Step 1 ignoriert untracked `tmp/agents/sessions/`; Step 4 staged nur Release-Dateien und committet non-interactive mit `git commit -m "chore(release): vx.y.z"`

## Entscheidungen
- Uncommitted Release-Prep (`CHANGELOG.md`, `README.md`, `README.de.md`) aus `2026-12-20-48-release` unverändert gelassen – werden erst beim nächsten `/release` committet/gepusht.

## Offen
- SSD weiterhin sehr voll (434/460 GB belegt, nur 2,8 GB frei) – Maintainer sollte außerhalb des Repos Speicher freigeben.
- `2026-12-20-48-release` wurde durch `ENOSPC` unterbrochen; `v0.112.0`-Prep (`CHANGELOG.md`, `README.md`, `README.de.md`) liegt uncommittet vor.

## Nächster Schritt
Diese Fixes committen und danach `/release` für `v0.112.0` erneut ausführen (oder zunächst Speicher auf der SSD prüfen/freigeben).

## Hinweise für die nächste Session
- Geprüft: `launchChrome().close()` hinterlässt keine `tmp/chrome-profile-*`-Ordner mehr.
- `CHANGELOG.md`, `README.md`, `README.de.md` enthalten bereits das uncommittete Release-Prep für `v0.112.0` – nicht versehentlich überschreiben oder mit in den Fix-Commit mischen.
- Bei erneutem `ENOSPC` oder hängendem E2E zuerst `df -h .` und `tmp/chrome-profile-*` prüfen.
