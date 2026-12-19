# Handprüfung Android – Install-Knopf (live: v0.63.1, Fix 7e64c38)

Seite: die Pages-URL der App. Jeder Punkt: ✓ / ✗ + kurze Notiz.

## Chrome Android
1. [ ] Nicht installiert, Browser-Tab öffnen → Install-Knopf sichtbar.
2. [✗ 2026-12-19: Knopf bleibt sichtbar] Knopf → Systemdialog → installieren → Knopf verschwindet im Tab.
3. [ ] Installierte App öffnen → About zeigt **0.63.1** (bzw. neueste Release-Version).
4. [✗ 2026-12-19: Knopf wird immer angezeigt] App schließen, dieselbe Seite im Browser-Tab neu laden → **kein** Install-Knopf.
5. [ ] App deinstallieren (Startbildschirm lange drücken → Deinstallieren).
6. [ ] Browser-Tab neu laden (ggf. zweimal, Chrome braucht etwas) → Knopf **kommt zurück** (das ist der Fix).
7. [ ] Nach dem nächsten Release: installierte Instanz öffnen → Update-Toast erscheint.

## Firefox Android
8. [ ] Nicht installiert → Knopf öffnet die Anleitung („Zum Startbildschirm hinzufügen“).
9. [ ] Nach Hinzufügen: Verknüpfung öffnen, dann Browser-Tab neu laden → kein Knopf.
10. [ ] Verknüpfung entfernen → Tab neu laden → Knopf wieder da.
    (Firefox kennt `getInstalledRelatedApps` nicht; Erkennung nur über den Anzeigemodus, D78. Ein ✗ bei 9 ist hier erwartbar, dann bitte notieren.)

## ¡Vamos!-Import – entfällt (Maintainer braucht ihn nicht)
11. [ ] In ¡Vamos! (carlplagens.github.io/spanish-learning-app) Statistik → Fortschritt exportieren → `vamos-fortschritt-JJJJ-MM-TT.json`.
12. [ ] In der App: Einstellungen → Import → Datei wählen → Spanisch-Kurs zeigt den Fortschritt.
