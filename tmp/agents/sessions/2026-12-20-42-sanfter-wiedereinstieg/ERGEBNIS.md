# Ergebnis – Session 2026-12-20-42-sanfter-wiedereinstieg – Sanfter Wiedereinstieg nach Pause

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (353/353 Tests, 8/8 Packs, Shell 92,2/150 KB gzip); `e2e-smoke.mjs` + gezielter Comeback-E2E grün

## Kurzfassung
Phase-6-Quick-Win „Sanfter Wiedereinstieg nach Pause“ (D93) umgesetzt: Ab ≥ 5 inaktiven Tagen ersetzt eine freundliche Comeback-Box auf der Kursseite die abschreckende Fällig-/Neu-Anzahl (auch im Ruhigen Modus). Sie bietet eine 10-Karten-Runde aus den vertrautesten fälligen Karten und verteilt den restlichen Rückstand gleichmäßig auf die nächsten Tage (morgen bis +14 Tage), ohne Boxen oder Statistiken anzufassen.

## Geändert
- `src/core/comeback.js` – `COMEBACK_AFTER_DAYS = 5`, `COMEBACK_SIZE = 10`, `SPREAD_PER_DAY = 10`, `MAX_SPREAD_DAYS = 14`, `inactiveDays`, `spreadBacklog`, `selectComeback`
- `test/core/comeback.test.mjs` – 8 Unit-Tests für `inactiveDays`, `spreadBacklog` und `selectComeback`
- `src/ui/views/course.js` – `comebackBox` ersetzt Fällig-/Neu-Anzeige bei aktivem Plan (auch im Ruhigen Modus), unterdrückt doppelte `greet.back`-Zeile, stuft `.quick-button` auf sekundär zurück und hält `.flash-actions .flash-button` stabil
- `src/styles/base.css` – Styles für `.comeback-box`, `.comeback-title`, `.comeback-body`, `.comeback-spread`, `.comeback-button` (Tokens + logische Properties)
- `packs/ui/en.yaml` & `packs/ui/de.yaml` – Version `1.41.0` → `1.42.0`, Keys `learn.comebackTitle`, `learn.comebackBody`, `learn.comebackSpread`, `learn.comebackStart`
- `docs/ARCHITECTURE.md` – Entscheidung D93 in §18 ergänzt

## Entscheidungen
- Vertrauteste fällige Karten zuerst, Rest-Backlog über morgen..+14 Tage gestreckt (dringendste Karten zuerst), Boxen/Statistiken unverändert → ARCHITECTURE §18 D93
- Comeback-Banner auch im Ruhigen Modus aktiv, doppelte `greet.back`-Zeile unterdrückt und `.quick-button` solange sekundär

## Offen
- Keine offenen Restarbeiten zu D93.

## Nächster Schritt
Nächster Phase-6-Priority-1-Quick-Win aus `docs/ROADMAP.md`: „Problemwörter knacken (5er-Runde)“.

## Hinweise für die nächste Session
- Gezielter Comeback-E2E wurde mit 15 überfälligen Karten + 7 Tagen Pause geprüft: `.comeback-box` ohne doppelte Begrüßung, axe hell/dunkel sauber, 0 px Overflow, Klick startet 10-Karten-Session und verschiebt die restlichen 5 Karten auf nach heute.
- `packs/ui/en.yaml` und `de.yaml` sind jetzt `1.42.0`. `.flash-actions .flash-button` bleibt für Karteikarten stabil.
- Keine neuen Skripte unter `scripts/` nötig gewesen.
