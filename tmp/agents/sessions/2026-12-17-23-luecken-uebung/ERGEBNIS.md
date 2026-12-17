# Ergebnis – Session 2026-12-17-23 – Lückentext-Übung im Tab „Üben“

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (377 Tests, Budgets ok) · `e2e-smoke.mjs` grün inkl. axe hell/dunkel für Lückentext

## Kurzfassung
Neue Übungsart „Lückentext“ im Tab „Üben“: Beispielsatz der Karte mit gelöschtem Wort, Bedeutung + Satzübersetzung als Hilfe, das Wort wird getippt und mit `checkAnswer` (Pack-Regeln, Sonderzeichen-Tasten) bewertet. XP/Tagesziel, kein Leitner (wie D76).

## Geändert
- `src/core/exercises/cloze.js` – `makeGap` (Begriff als ganzes Wort im Satz, ohne Klammer-Hinweis, auch ohne führenden Artikel; längster Treffer zuerst), `clozeRound`
- `test/core/cloze.test.mjs` – 5 Tests
- `src/ui/views/practice/cloze.js` – Runde (Lücke `_____` + visually-hidden „Lücke“, nach Antwort `mark.cloze-gap` mit Wort)
- `src/ui/views/practice.js` – Eintrag „Lückentext“ (nur Karten mit Lücke, `selectSession`-Reihenfolge), `choiceCard` → generisches `entryCard(ctx, kind, start)`
- `src/styles/base.css` – `.cloze-sentence/.cloze-gap/.cloze-help`
- `packs/ui/en.yaml`, `de.yaml` – Keys `cloze.*`, Version 1.34.0
- `scripts/agent/e2e-smoke.mjs` – Lückentext-Runde bis zum Ende; INDEX-Zeile ergänzt
- `docs/ARCHITECTURE.md` – D77 · `CHANGELOG.md` Unreleased · ROADMAP

## Entscheidungen
- Nur exakte Ganzwort-Treffer, keine Flexions-Raterei (groß ≠ großen) – sonst falsche Lücke; Abdeckung ca. 60 % (de), 72–83 % (en), 74 % (es) der Karten → ARCHITECTURE §18 D77
- Antwort = Schreibweise im Satz (Groß/klein egal über `checkAnswer`)

## Offen
- Kein Screenshot angesehen (axe grün); Optik der Lücke einmal mit `shot` prüfen
- Verbformen- und Lückentext-View teilen viel Code (Tasten, Urteilstext, Rundenende) – bei der nächsten getippten Übung gemeinsamen Baustein herausziehen

## Nächster Schritt
Nächste Übungsart „Hören“ im Tab „Üben“ (Muster D76/D77) oder weitere Grammatik-Tabellen.

## Hinweise für die nächste Session
- E2E: nach einer Runde im Üben-Tab steht der Hash schon auf `#/practice` → `visit("practice")` rendert nicht neu; „Fertig“ klicken und mit `until` warten.
- Abdeckung messen: Pack-JSON aus `_site/packs/languages/*.json` laden, `categories[].cards` durch `makeGap(card, answerCheck.articles)` schicken.
- Screenshot Lückentext: `--click 'a[href="#/practice"]' --click '#cloze ~ .button'`.
