# Ergebnis – Session 2026-12-16-30-app-shell-budget – App-Shell-Budget entlasten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (212 Tests, alle Budgets), `e2e-sw.mjs` grün

## Kurzfassung
Der Build liefert JS/CSS ohne ganzzeilige Kommentare aus. Die Shell schrumpft von 61,2 auf 43,0 KB gzip (Budget 60). Zeilennummern bleiben gleich, die Quellen behalten ihre Kommentare.

## Geändert
- `scripts/lib/build.mjs` – `stripComments(source, path)` (JS: `//`-Zeilen außerhalb von Template-Literalen leeren; CSS: `/* */` leeren)
- `scripts/build/build.mjs` – wendet es vor Hash/Precache auf alle `.js`/`.mjs`/`.css` an
- `test/scripts/build.test.mjs` – 4 Tests (Zeilen, Templates, Abbruch statt Raten, CSS)
- `docs/ARCHITECTURE.md` – §15 (gemessen am Build), §18 D51

## Entscheidungen
- Kommentare im Build entfernen statt Views per `import()` → D51. Das Budget zählt alle vorab gecachten Shell-Dateien, Lazy Loading hätte also nichts gespart. Ein Minifier hätte eine Dev-Abhängigkeit und unlesbaren Code bedeutet.

## Offen
- nichts

## Nächster Schritt
STATUS Nr. 1 (Wortlisten) wartet auf die Niveau-Entscheidung. Bis dahin kommt eine Maintainer-Frage oder eine neue Aufgabe.

## Hinweise für die nächste Session
- Gemessen wurde mit `_site/`-Dateien: ganzzeilige Kommentare ≈ 18,6 von 59 KB gzip JS.
- Bricht der Build mit „cannot strip comments“ ab: ein Backtick oder Quote steht in einem Regex. Abhilfe: escapen (`\x60`, `\x27`) oder `new RegExp("…")`. Den Scanner nicht abschalten.
- Kommentare am Zeilenende bleiben stehen (die Marker `@build:` in sw.js brauchen das).
