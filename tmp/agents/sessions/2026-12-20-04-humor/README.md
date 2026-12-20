# Session 2026-12-20-04-humor – Humor

**Auftrag:** Situative Sprüche einführen (Serie richtiger Antworten, Revanche nach Fehler, spät abends, Rückkehr nach Pause) in `core/` plus Texte im Design-Pack. Sachliche UI-Texte witziger umschreiben (allDone, practice.empty, backupDue, packs.done, Abzeichen-Hinweise).
**Quelle:** Nutzerauftrag (Koordinator-Sitzung, Frage „was könnte witziger wirken“ mit „ja“ bestätigt).

## Umfang
- Drin: Auswahl-Logik für situative Sprüche in `core/` mit Tests in `test/`; Design-Pack-Texte (`designs/default`, ggf. `designs/es`); UI-Keys in `packs/ui/en.yaml` + `de.yaml`; Umschreibung der genannten Keys.
- Nicht drin: neue Animationen/Figuren, neue Abzeichen; Maintainer-Feedback zur Tonalität abwarten.
- STATUS: Wischgesten, Sprachausgabe und CHECKLISTE-ANDROID als vom Maintainer bestätigt festhalten; CI-Nachschau bleibt offen.

## Plan
1. Bestehende Sprüche und Keys finden (Grep auf `designPhrases`, `allDone`, `backupDue`, `packs.done`), nicht ganze Dateien lesen.
2. Auswahl-Logik als pure Funktion in `core/` (Zeit als Parameter), Tests in `test/`.
3. Texte in Design-Pack und UI-Packs (en als Referenz, de), Schema-Check via `npm run validate`.
4. `npm run check`, dann Skill `session-end` (ERGEBNIS, STATUS, INDEX, ROADMAP).
