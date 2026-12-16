# Ergebnis – Session 2026-12-16-12 – Kurse anzeigen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, 139 Tests, Validate, Build); Sichtprüfung per `shot` (de hell, en dunkel)

## Kurzfassung
Die App zeigt Kurse: Liste aller Sprach-Packs je Lernsprache aus der Registry (`coverage`), Auswahl speichert `settings.course = { id, from }`.
`#/learn` zeigt dann die Kursübersicht (Themen mit Kartenzahl, Karten je Niveau), sonst die Liste; `#/courses` wechselt den Kurs.

## Geändert
- `src/core/courses.js` (neu) – `learnerLanguages`, `listCourses`, `findCourse`, `courseOverview`; Tests in `test/core/courses.test.mjs`
- `src/core/settings.js` – Feld `course` (`{ id, from }` oder null, streng normalisiert); Tests in `storage.test.mjs`
- `src/ui/views/course.js` (neu) – Kursliste, Kursübersicht (lädt Pack mit Hash-Prüfung, `cachePacks`, `aria-busy` beim Laden, Retry)
- `src/ui/views/index.js` – `learn` nutzt Kurs/Liste, neue Route `courses`; `back(t, href)`
- `src/ui/router.js` – `navigate(hash)` rendert auch die aktuelle Route neu
- `src/ui/shell.js` – `#/courses` markiert den Tab „Lernen“
- `src/styles/base.css` – `.course-row`, `.topic`, `.count`
- `packs/ui/en.yaml`, `de.yaml` – Keys `course.*`, Version 1.6.0
- `scripts/build/shot.mjs` + `scripts/INDEX.md` – nach `--click` auf `aria-busy` warten
- `docs/ARCHITECTURE.md` D42, `docs/ROADMAP.md`, `CHANGELOG.md`

## Entscheidungen
- Kurs = Sprach-Pack × Lernsprache, Liste aus Registry-`coverage` > 0, nie die eigene Sprache, UI-Sprache zuerst → ARCHITECTURE §18 D42
- Teilübersetzte Kurse (de auf Spanisch, 33 %) werden angeboten, mit Anteil
- Name der Lernsprache über `Intl.DisplayNames` (Fallback: Code), kein eigener Key je Sprache

## Offen
- Design folgt noch nicht dem Kurs (`settings.design` bleibt im Speicher „default“); braucht das Pack vor dem Design → beim Design `designs/es` lösen
- Niveau-Wahl (`onboarding.chooseLevel`) und Lerneinheit fehlen; danach `requestPersistence` und Manifest-Screenshots
- „✓ offline verfügbar“ nach dem Pack-Download wird noch nicht angezeigt

## Nächster Schritt
Lernansicht (Karteikarten) für den gewählten Kurs, mit Niveau-Wahl beim ersten Mal.

## Hinweise für die nächste Session
- Kurs per Klick in `shot`: `npm run shot -- '#/learn' --lang de --theme light --click '.course-row'` – nur eine `--theme`, sonst startet der Dunkel-Lauf schon mit gespeichertem Kurs.
- Emojis erscheinen im headless Chrome als Kästchen (keine Emoji-Schrift) – kein App-Fehler.
- `main.append(null)` schreibt „null“: native `append` filtert nicht, nur `el()` tut das.
- Aus einer View die gleiche Route neu zeichnen: `navigate()` aus `ui/router.js` (setzen von `location.hash` auf denselben Wert feuert kein `hashchange`).
