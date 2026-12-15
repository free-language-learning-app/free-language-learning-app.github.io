# Ergebnis – Session 2026-12-15-01-fundament – Architektur, Agenten-Regeln, Skills, README

**Status:** ✅ fertig  ·  **Prüfung:** `node --test`: 8/8 grün; alle 7 Agent-Scripts einmal echt ausgeführt;
Logo 924 Bytes, `svg-check` ok, gerendert bei 200/48 px hell + dunkel

## Kurzfassung
Phase 0 steht: Architektur (Pakete, Offline, Updates, Datenschutz, Lernmethoden, Gamification, Budgets,
Entscheidungen D1–D14), Roadmap Phase 1–7, Agenten-Regeln mit 6 Skills, wiederverwendbare Scripts mit
Katalog, Name „Free Language Learning App“ mit dem Logo des Maintainers und README auf Englisch und Deutsch. Noch kein App-Code.

## Geändert
- `docs/ARCHITECTURE.md` – Architektur §1–19 (Paketformate mit YAML-Beispielen, Sicherheit §12, Offene Fragen §19)
- `docs/ROADMAP.md` – Phasen 0–7 + später
- `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`) – Regeln für alle Agenten, Claude importiert sie
- `.claude/skills/` – session-start, session-end, new-pack (+ rules.md), frontend, review (+ checklist.md), release
- `scripts/README.md`, `scripts/INDEX.md` – Regeln und Katalog; `scripts/agent/*.mjs` (7 Scripts + templates/),
  `scripts/lib/*.mjs` (cli, md, sessions, svg), `test/scripts/lib.test.mjs`
- `src/icons/logo.svg` – Logo des Maintainers (Lernkarte als Sprechblase + Globus), minimiert 1544 → 924 Bytes
- `README.md` (en), `README.de.md`, `SECURITY.md`, `CONTRIBUTING.md`, `.github/FUNDING.yml` (PayPal), `.gitignore` (statt Go-Vorlage)
- `docs/STATUS.md`, `docs/sessions/INDEX.md`, dieser Ordner

## Entscheidungen
- Name „Free Language Learning App“ und Logo vom Maintainer (D14); mein Vorschlag „Pollyglot“ + Papagei wurde verworfen.
  Speicher-/Cache-Präfix `flla`. Im Original-Logo fehlte die Äquator-Linie (Verlauf mit objectBoundingBox
  auf einer Linie der Höhe 0 wird nicht gezeichnet) → Verlauf mit `gradientUnits="userSpaceOnUse"` repariert.
- Vanilla JS ohne Laufzeit-Abhängigkeiten, YAML-Pakete → JSON beim Build, nur Daten in Paketen (D1–D4).
- IndexedDB statt localStorage (D5), Single Page mit Hash-Router (D7), keine Statistik (D11).
- Code + öffentliche Doku Englisch, Session-Doku Deutsch (D8). Scripts als Node `.mjs` mit getesteter `lib/` (D13).
- `.claude/settings.json` mit Rechte-Freigaben wurde vom Auto-Modus blockiert → weggelassen.

## Offen
- Q1–Q6 in ARCHITECTURE §19 (Kurzname unter dem Icon, Repo-Umbenennung für die Root-URL, Inhaltslizenz, Inhalte aus ¡Vamos!/Cheerio!, Statistik, Maintainer-Handle).
- Repo-Kurzbeschreibung + Topics auf GitHub setzen (Text siehe unten).
- Nichts committet.

## Nächster Schritt
Phase 1: `package.json` + `scripts/build/dev-server.mjs`, `build.mjs`, `check-size.mjs`, dann CI und Security-Workflows.

## Hinweise für die nächste Session
- Start: `node scripts/agent/context.mjs`. ARCHITECTURE nie ganz lesen: `md-outline.mjs` / `md-section.mjs`.
- `node --test` ohne Ordner-Argument aufrufen (`node --test test/` schlägt fehl).
- Git nutzt hier SHA-1, `actions/checkout` geht also normal (anders als bei ¡Vamos!, das SHA-256 nutzt).
- `render-svg.mjs` braucht Chrome/Chromium/Edge (sonst `CHROME=…`) und schreibt nach `tmp/renders/`.
- Lernlogik-Vorlage: `../spanish-learning-app/src/app/lernen/lernlogik.js` (Leitner, `bewerte`), PWA: `src/app/pwa.js`, `sw.js`.
- Keine eigenen Markennamen oder Maskottchen für die App erfinden; Name und Logo bestimmt der Maintainer.
- Repo-Kurzbeschreibung (GitHub „About“): „Free, open-source language-learning app for every language. Works
  offline, installs on any device, no account, no ads, no tracking. Flashcards, spaced repetition and games;
  every language, design and UI translation is a pack you can add by pull request.“
  Topics: language-learning, pwa, offline-first, spaced-repetition, flashcards, vocabulary, i18n,
  open-source, privacy, education, vanilla-js, leitner-system
