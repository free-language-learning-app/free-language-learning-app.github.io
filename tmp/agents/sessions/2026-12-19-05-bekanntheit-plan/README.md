# Session 2026-12-19-05-bekanntheit-plan – Gemini-Hinweise zur Bekanntheit bewerten

**Auftrag:** Gemini-Hinweise zur Bekanntheit der Web-App prüfen (Repo-Stand gegen AGENTS.md/STATUS abgleichen) und eine Roadmap-Reihenfolge vorschlagen. Keine Dateiänderung außer dieser README.
**Quelle:** Nutzerauftrag (Koordinator-Kontext mit Gemini-Text, Mitte des Textes dort gekürzt)

## Umfang
- Drin: Bewertung je Punkt (Meta/OG/noscript, robots/sitemap, Search Console, README-Screenshots, Topics, good first issues, Web Share, Verzeichnisse, Foren/Show HN, Pitches), Abgleich mit AGENTS.md-Regeln (Maskottchen, keine Drittanfragen, extern sichtbare Schritte nur nach Zustimmung), Roadmap-Vorschlag.
- Nicht drin: Umsetzung; Eintrag in Verzeichnisse, Pitches, Repo-Einstellungen (Maintainer).

## Plan
1. Gemini-Punkte gegen AGENTS.md und STATUS prüfen (Kaktus-Maskottchen widerspricht „keine Maskottchen für die App“; Topics/Labels stehen schon unter „Wartet auf den Maintainer“).
2. Technik-Punkte einordnen: index.html Meta/OG/noscript (CSP beachten, kein Inline-Script), robots.txt + sitemap.xml im Build, Web Share ohne Tracking.
3. Sichtbarkeit-Punkte als Maintainer-Entscheidungen markieren (Search Console, Verzeichnisse, Show HN, Mails).
4. Roadmap-Vorschlag in Batches schreiben (Technik zuerst, dann Repo/Labels, dann extern), dann Skill `session-end`.
