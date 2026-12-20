# Session 2026-12-20-03-install-translate – Google-Translate-Option + Install-Button ausblenden

**Auftrag:** (1) Optionale Google-Translate-Anbindung, in den Einstellungen ein- und ausschaltbar; vorher prüfen, ob sie nach den Google-Nutzungsbedingungen zulässig ist. (2) Install-Button ausblenden wie in `../spanish-learning-app`, dort funktioniert es.
**Quelle:** Nutzerauftrag (Coordinator-Session)

## Umfang
- Drin: ToS-Prüfung (Ergebnis in ERGEBNIS.md, Grenze klar benennen; Google-Dienste senden Text off-device → nur opt-in mit Erklärung, AGENTS.md Sicherheit); Install-Button-Fix übernehmen (zuerst Vergleich mit spanish-learning-app, nur das Nötige).
- Nicht drin: API-Key-Verwaltung als Backend (kein Server; Browser-Key wäre sichtbar – erst klären, wenn ToS/Architektur es verlangen); Push/Release.

## Plan
1. Google-Nutzungsbedingungen prüfen (Translation API vs. Translate-Web-Widget, Speicherung, Attribution) und Ergebnis + Empfehlung festhalten.
2. Install-Button: Lösung aus `../spanish-learning-app` ansehen (gezielt grep, nicht ganze Dateien), in `ui/install` übertragen, E2E/Test prüfen.
3. Translate-Option als opt-in in Einstellungen (`core/settings`, `t()`-Keys in `packs/ui/en.yaml` + `de.yaml`), Logik in `core/`, DOM in `ui/`.
4. `npm run check`, dann Skill `session-end`. Kein Commit ohne Auftrag.

## Hinweise für den Hauptagenten
- Ausgeschlossene Nächste Aufgaben: keine. Nr. 2 (Manifest-Screenshot zeigt „Install“) hängt thematisch am Install-Button – mit prüfen.
- Install-Logik: STATUS-Hinweise zu D78/D82 (`detectInstall`, `beforeinstallprompt`).
