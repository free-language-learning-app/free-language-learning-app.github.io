# Ergebnis – Session 2026-12-20-11-e2e-browser – RTL-Smoke + Overflow-Prüfung

**Status:** 🟡 teilweise  ·  **Prüfung:** `npm run check`: grün; `e2e-smoke.mjs` und `e2e-smoke.mjs --rtl` lokal grün (macOS Chrome)

## Kurzfassung
Der E2E-Smoke läuft jetzt auch rechts-nach-links (`--rtl`, zweiter Schritt im CI-Job `e2e`) und prüft auf jedem Screen, dass nichts breiter als der Viewport ist. Firefox/WebKit sind nicht ohne neue Dev-Abhängigkeit machbar → wartet auf Entscheidung.

## Geändert
- `scripts/agent/e2e-smoke.mjs` – Option `--rtl` (erzwingt `dir="rtl"` auf `<html>`, prüft gespiegelte Tab-Leiste); Overflow-Prüfung je Screen in beiden Modi
- `.github/workflows/ci.yml` – Job `e2e`: zweiter Schritt `e2e-smoke.mjs --rtl`
- `scripts/INDEX.md` – Zeile `agent/e2e-smoke.mjs` ergänzt

## Entscheidungen
- RTL wird erzwungen statt per RTL-UI-Pack: es gibt keins. `render()` in `app.js` setzt `dir` bei jedem Rendern neu, darum überschreibt ein Init-Skript den Setter `HTMLElement.prototype.dir` (nur für `<html>`) statt `dir` einmal zu setzen.
- Kein neuer CI-Job, sondern zweiter Schritt im Pflicht-Job `e2e` (Branch Protection bleibt unverändert).

## Offen
- Firefox/WebKit: kein Treiber im Repo, CI ist Linux (safaridriver nur macOS). Vorschlag: Playwright als Dev-Abhängigkeit nur für einen eigenen, nicht verpflichtenden CI-Job (Browser-Download im Job). Braucht Zustimmung des Maintainers (AGENTS.md: neue Dev-Abhängigkeit).
- Lighthouse ≥ 95 nicht angefasst.

## Nächster Schritt
Nach Entscheidung des Maintainers: Firefox/WebKit-Job mit Playwright (oder Punkt streichen), danach Lighthouse.

## Hinweise für die nächste Session
- Gegenprobe Overflow: `printf 'main h1{margin-inline-start:120vw}' >> _site/styles/base.css` → Smoke meldet „no horizontal overflow (… px)“; danach `npm run build`.
- Zwei Smoke-Läufe parallel brauchen verschiedene Ports (`--port 8784`); Debug-Port = Port + 100.
- Neue Ansicht mit absichtlich breitem Inhalt (z. B. Tabelle) → in eigenem Container scrollen lassen, sonst schlägt die Overflow-Prüfung an.
