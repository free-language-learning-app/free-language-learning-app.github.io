# Ergebnis – Session 2026-12-19-08 – Pack-Gerüst und Pack-Autor-Anleitung

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (321 Tests, 7 Packs valide, Build + Budgets ok; 3 alte Biome-Warnungen in `base.css`/`build.test.mjs`)

## Kurzfassung
`npm run new-pack -- <kind> <id>` erzeugt jetzt Gerüste für alle vier Pack-Arten, die sofort `npm run validate` bestehen. CONTRIBUTING.md „Packs“ ist zur Anleitung für Pack-Autoren ausgebaut.

## Geändert
- `scripts/build/new-pack.mjs` – neu: language/addon/design/ui, version 0.1.0, minApp = App-Version, TODO-Marker, `--author`, `--root`, überschreibt nie
- `test/scripts/new-pack.test.mjs` – alle vier Arten auf Kopie von `packs/` → validate grün; Fehlerfälle (existiert, Kategorie-Kollision, unbekannte Basis, falsche Id, falsche Art)
- `package.json` – Script `new-pack`
- `CONTRIBUTING.md` – Abschnitt „Packs“: Arten-Tabelle, Schritte, Sprach-Packs/Addons, Designs, UI-Übersetzungen, Regeln (retired, version, changes, Lizenzen)
- `scripts/INDEX.md` (Zeile ✅), `docs/ROADMAP.md` (abgehakt + neuer Punkt TODO-Warnung), `.claude/skills/new-pack/SKILL.md` (Schritt 1), `CHANGELOG.md`

## Entscheidungen
- UI-Gerüst: nur `app.name` aktiv, alle anderen en-Keys als Kommentar – sonst zählte unübersetztes Englisch als übersetzt (Abdeckung ehrlich).
- Design-Gerüst kopiert die Tokens von `designs/default` – die bestehen den Kontrast-Check sicher.
- Addon: Basis-Sprache = Teil vor dem ersten `-` der Id; Slug = Kategorie-Id, darf in der Basis nicht existieren.
- `--author` Default `your-github-handle` (gültiges Muster, damit validate grün; Autor ersetzt es). Kein Auslesen von git config.

## Offen
- validate-packs warnt noch nicht vor übrig gebliebenen `TODO` in Packs (ROADMAP Phase 3).

## Nächster Schritt
STATUS „Nächste Aufgaben“ Nr. 1 (braucht Gerät/Maintainer) oder die TODO-Warnung in validate-packs.

## Hinweise für die nächste Session
- Gerüst ausprobieren ohne `packs/` zu ändern: `cp -R packs <scratch>/ && npm run new-pack -- language it --root <scratch>/packs` und `node scripts/build/validate-packs.mjs --root <scratch>/packs`.
- Ändert sich ein Pflichtfeld in `schemas/`, schlägt `new-pack.test.mjs` an → Gerüst in `new-pack.mjs` mitziehen.
- Die UI-Gerüst-Logik liest `strings:` aus `ui/en.yaml` zeilenweise (eingerückte Zeilen bis zum nächsten Top-Level-Key); en.yaml muss `strings:` als eigene Zeile behalten.
