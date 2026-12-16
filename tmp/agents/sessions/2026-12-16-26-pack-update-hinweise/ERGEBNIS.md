# Ergebnis – Session 2026-12-16-26 – Pack-Updates: Hinweise im Toast und Badge

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (193 Tests), `e2e-sw` 26/26 grün (mit/ohne Trusted Types)

## Kurzfassung
Packs können im Header `changes` (localizedText) tragen; der Compiler kopiert es schon in die Registry. Nach dem Hintergrund-Update zeigt ein schließbarer Toast Name, Version und `changes` der aktualisierten Packs. Bei ausgeschaltetem Auto-Update zeigt ein Badge an „Mehr“ (Tab) und an „Kurse und Pakete“ „N Updates“.

## Geändert
- `src/core/pack-store.js` – `packsInUse` (aus der Packs-View verschoben), `updateCount`, `updatedEntries`, `updateNotes`
- `src/ui/pack-store.js` – `updatePacks` liefert `entries`; neu `pendingUpdates()`
- `src/ui/toast.js` – Toast-Stapel `#toasts`, `showPackToast`/`hidePackToast`; `src/styles/base.css` – Stapel, Badge, `.visually-hidden`
- `src/app.js` – `packNotes`/`packUpdates`, `syncPackBadges()` ohne Re-Render, `ctx.setPackUpdates`
- `src/ui/shell.js`, `src/ui/views/index.js`, `src/ui/views/packs.js` – Badge-Slots, View meldet Anzahl
- `schemas/defs.schema.yaml` – optionales `changes` im Header; `packs/ui/{en,de}.yaml` 1.13.0 (`packs.updates`, `status.packsUpdated`, `status.close`)
- `scripts/agent/e2e-sw.mjs` – Toast zeigt `changes` + schließt; Badge bei Auto-Update aus
- `test/core/pack-store.test.mjs`, ARCHITECTURE §5.1-Beispiel + D48, CHANGELOG

## Entscheidungen
- Toast nur für Packs mit `changes`-Text; „aktualisiert“ zählt auch Packs, deren neue Version neben einer alten liegt (Kurspaket lädt die View selbst) → D48
- Badge ohne Packs in Benutzung: die lädt die App beim Start ohnehin frisch (sonst Race: 3 statt 2) → D48

## Offen
- E2E für `needsApp` (ROADMAP-Rest)
- Badge/Toast-Optik nicht per Screenshot geprüft (nur E2E-DOM)

## Nächster Schritt
Backup Export/Import (STATUS Nr. 1).

## Hinweise für die nächste Session
- Toasts liegen in `#toasts` (fester Stapel); neuen Toast per `place()` in `ui/toast.js`, nie per `render()`.
- Badges: Elemente mit `data-pack-updates="count|text"`, gefüllt von `syncPackBadges()` in app.js.
- `changes` bei jeder Pack-Version ersetzen, sonst zeigt der Toast alten Text. UI-Packs bewusst ohne `changes`.
- E2E: Variable `expected` existiert schon weiter unten in `e2e-sw.mjs` (Name-Konflikt).
