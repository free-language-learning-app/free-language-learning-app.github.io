# RTL-Pfeil im Zurück-Link

Aufgabe (STATUS #1): Der Pfeil in „← Zurück“ zeigt bei RTL-Oberfläche falsch herum.

## Plan
1. Pfeil als eigenes `<span class="back-arrow" aria-hidden="true">` in `src/ui/views/index.js`
2. CSS: `.back-arrow` unter `[dir="rtl"]` spiegeln (`scaleX(-1)`), Abstand per `gap`
3. `npm run check`, dann Skill `session-end`
