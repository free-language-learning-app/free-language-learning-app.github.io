# Session 2026-12-19-10-verbformen-notiz – Tabellen-Notiz bei Verbformen

**Auftrag:** Bei der Übung „Verbformen“ (Tab „Üben“) unter „Frage 1 von 10“ dieselbe Tabellen-Notiz zeigen wie bei Lückentext, Hören und Multiple Choice.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Kleinigkeit).

## Umfang
- Drin: Notiz in der Verbformen-Runde (Übungs-Komponente unter `src/ui/views/practice/`, Text über `t('…')` mit Key in `packs/ui/en.yaml` und `de.yaml`), Test im Smoke-/Übungs-Test, `npm run check`.
- Nicht drin: Social-Bild (Nr. 3, optional), Android-Handprüfung, ¡Vamos!-Commit (wartet auf Maintainer).

## Plan
1. Vorhandene Notiz in Lückentext/Hören (`ui/views/practice/typed-round.js` bzw. Nachbarn) anschauen und die Verbformen-Runde gleich aufbauen.
2. Key anlegen (en + de), nur Key-Präfix greppen.
3. `npm run check`, dann Skill `session-end`.
