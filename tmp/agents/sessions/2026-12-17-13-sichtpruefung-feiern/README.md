# Session 2026-12-17-13-sichtpruefung-feiern – Sichtprüfung Feier- und Sticker-Box

**Auftrag:** Feier-Box (Rang/Sticker/Tagesziel am Rundenende) und Sticker-Box per `npm run shot` sichtprüfen: frischer Browser, eine Runde „Gut“ im es-Kurs ergibt alle drei Feiern. Befund in ERGEBNIS.md.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Screenshots (klein, Breite 390) der Feier- und Sticker-Box; Befund (Layout, Lesbarkeit, Kontrast, Reduced Motion); bei Auffälligkeit kleine Korrektur nur nach Rücksprache, falls sie das Budget betrifft.
- Nicht drin: Schließen der App-Shell-Budgetfrage (59,9/60 KB gzip) – das klärt der Maintainer (STATUS-Hinweis). Pack-PR-Action (Nr. 3) und ¡Vamos!-Export (Nr. 2, braucht Zustimmung).

## Plan
1. Kurs es, Runde „Gut“ per `npm run shot` mit `--click`-Schritten; Ausgabe unter `tmp/shots/`.
2. Befund zu den drei Feiern und zum Budget notieren.
3. `npm run check` nur, falls Dateien geändert wurden, dann Skill `session-end`.
