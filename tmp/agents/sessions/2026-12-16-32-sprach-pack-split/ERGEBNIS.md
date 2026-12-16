# Ergebnis – Session 2026-12-16-32 – Sprach-Pack-Split

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 283 Tests, 7 Packs gültig, Budgets ok (de 146,5/150 KB, noch ungeteilt)

## Kurzfassung
Der Compiler teilt ein Sprach-Pack, dessen Datei über 150 KB gzip liegt, nach Lernsprache: Basis ohne `tr`/`example.tr` plus `languages/<id>/tr-<lang>-<sha8>.json` je Lernsprache, in der Registry unter `translationFiles`. Die App lädt für einen Kurs nur Basis + Lernsprache und führt sie zusammen. Heute greift der Split noch nicht (alle Packs unter Budget).

## Geändert
- `scripts/lib/compile.mjs` – `splitByTranslation`, `gzipBytes`, Option `splitAbove` in `compilePack`
- `scripts/lib/size.mjs` – `LANGUAGE_FILE_LIMIT` (eine Quelle für Budget und Split)
- `scripts/build/compile-packs.mjs` – `compileAll({ splitAbove })`, Default = Budget
- `schemas/registry.schema.yaml` – `translationFiles: [{ lang, url, bytes, sha256 }]`
- `src/core/packs.js` – `translationFile`, `courseFiles`, `withTranslations`
- `src/core/pack-store.js` – `packFiles` enthält alle Sprachdateien (Install/Update/Offline)
- `src/ui/packs.js` – `loadCourse(entry, from)`; `views/course.js`, `views/test.js` nutzen es, cachen auch die Sprachdatei
- `src/sw.js` – `PACK_FILE` erlaubt `.json` im Pack-Unterordner
- Tests: compile (Split, Roundtrip, Registry gültig), pack-store, sw
- `docs/ARCHITECTURE.md` – §5.6-Absatz neu, §15-Zeile, D53

## Entscheidungen
- Split nach Lernsprache, nicht nach Niveau – A1+A2 sind ~80 % der Karten (→ D53)
- Messung de: Basis 81 KB, +es 22 KB, +en 44 KB gzip
- Installieren/Updaten lädt alle Sprachdateien (Offline-Kurswechsel); Kurs-Ansicht nur die eigene
- Addons werden nicht geteilt

## Offen
- Kein E2E mit echtem geteiltem Pack im Browser (nur Unit-Tests; echte Packs liegen unter Budget)
- Basis selbst > 150 KB wäre weiterhin ein Budget-Fehler (dann Niveau-Split nötig)

## Nächster Schritt
STATUS Nr. 1 (Export in den alten Apps) oder E2E für geteiltes Pack, sobald ein Pack das Budget reißt.

## Hinweise für die nächste Session
- Split testen ohne großes Pack: `compileAll({ splitAbove: 0 })` bzw. `compilePack(…, { splitAbove: 10 })`.
- Sprach-Packs in Views immer über `loadCourse(entry, course.from)`, nicht `loadPack` – sonst fehlen bei geteilten Packs alle Übersetzungen.
- Nicht Prettier laufen lassen: Formatter ist Biome (Zeilenbreite 110); Prettier bricht Zeilen auf 80 um.
