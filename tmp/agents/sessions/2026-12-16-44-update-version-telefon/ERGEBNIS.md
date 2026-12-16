# Ergebnis – Session 2026-12-16-44 – Update kam nicht aufs Telefon

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (inkl. uncommitteter Konfetti-Änderungen aus Session 43)

## Kurzfassung
Das Telefon zeigte 0.31.0, weil die Tags `v0.36.1` und `v0.36.7` nur lokal lagen. Pages deployt nur auf gepushte `v*`-Tags (D20).
`v0.36.7` gepusht, Deploy geprüft. Release-Skill macht den Tag-Push und die Live-Prüfung jetzt zum Pflichtschritt.

## Geändert
- `.claude/skills/release/SKILL.md` – Schritt 4: Commit und Tag getrennt pushen, `git ls-remote --tags origin vx.y.z` prüfen; Schritt 5: Pages-Lauf für den Tag + `app.config.json` live prüfen
- Remote: Tag `v0.36.7` gepusht → Pages-Lauf 49910571862 (build/deploy/release grün), live `app.config.json` = 0.36.7, sw `VERSION` neu, GitHub-Release v0.36.7

## Entscheidungen
- `v0.36.1` nicht gepusht – ein zweiter Deploy bringt nichts, `v0.36.7` muss der letzte sein

## Offen
- Tag `v0.36.1` existiert nur lokal (optional pushen oder löschen)
- Auf dem Telefon bestätigen, dass das Update ankommt (App neu starten)

## Nächster Schritt
Erste Aufgabe aus STATUS.

## Hinweise für die nächste Session
- „Neue Version kommt nicht an“ → zuerst `git ls-remote --tags origin` und `gh run list --workflow pages.yml --limit 3`, nicht den Service Worker debuggen.
- Live-Version: `curl -s "https://free-language-learning-app.github.io/app.config.json?x=$RANDOM"`; `index.html` enthält keine Versionsnummer.
- `git push` allein schickt keine Tags.
