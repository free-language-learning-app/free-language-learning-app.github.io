# Session 2026-12-15-02-paket-devserver – package.json und Dev-Server

**Auftrag:** `package.json` (type module, engines ≥ 22, npm-Scripts) mit Lockfile und ein lokaler Dev-Server ohne Abhängigkeiten, der `src/` ohne Cache ausliefert.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `package.json`, `package-lock.json`, `scripts/build/dev-server.mjs`, Pfad-/MIME-Logik in `scripts/lib/` mit Tests, INDEX-Zeilen.
- Nicht drin: `build.mjs`, `check-size.mjs` (Nr. 2), Biome (Nr. 3), Packs kompilieren im Dev-Server (Phase 2, Compiler fehlt noch).

## Plan
1. Pure Logik `scripts/lib/serve.mjs` (sicherer Pfad, Content-Type, Header) + Tests
2. `scripts/build/dev-server.mjs` (GET/HEAD, `no-store`, 127.0.0.1, `--port`/`PORT`)
3. `package.json` + Lockfile, `npm run dev` real ausprobieren
4. `npm run check`, dann Skill `session-end`
