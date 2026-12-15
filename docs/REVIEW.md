last: 54ebc07 2026-12-15

Offene Befunde aus dem Review von `docs/ARCHITECTURE.md` (draft 0.2):

- [ ] Hoch – §7 Store `packs` nach Pack-ID: IDs sind nur pro Art eindeutig (Sprache `es` + Design `es`) → Schlüssel `<kind>/<id>`
- [ ] Mittel – §19 Q2 / §12 Root-URL heißt: die ganze Org ist ein Origin; weitere Pages-Repos der Org könnten Lernerdaten lesen, und der SW (Scope `/`) fängt ihre Requests ab
- [ ] Mittel – §5.6/§6 Pages hält nur den letzten Deploy: alte Hash-Dateien liefern danach 404 → vollständige Precache-Liste, bei 404/Hash-Fehler Registry neu laden
- [ ] Mittel – §17 Jeder Push auf `main` geht live, ohne Staging → Deploy nur bei Tags, Vorschau über die Pages eines Forks
- [ ] Mittel – §5.4 Kontrastprüfung ohne `cardBack` und ohne 3:1 für `line`/`accent` (WCAG 1.4.11)
- [ ] Niedrig – §13 Manifest-`id` ohne Wert; jetzt festlegen
- [ ] Niedrig – §4 „registry URL“ in `app.config.json` widerspricht D4 → relativer Pfad, nur gleicher Origin
- [ ] Niedrig – §5.6 `generated` in der Registry → jeder Build gilt als neue Version
- [ ] Niedrig – §5.3 Fortschrittsschlüssel `<packId>/<cardId>`: Sprache und Addon brauchen gemeinsam eindeutige IDs
- [ ] Niedrig – §15 Budget für den ersten Besuch (250 KB) ist kleiner als ein erlaubtes Sprachpaket (300 KB)
- [ ] Niedrig – §12 `frame-ancestors` geht nicht per `<meta>`: Clickjacking als Restrisiko dokumentieren
- [ ] Hinweis – §5.4 FontFace aus dem geprüften ArrayBuffer statt per URL laden
- [ ] Docs – Q2 ist entschieden (Root-URL, kein Server) → als D19 übernehmen, Q2 aus §19 entfernen
