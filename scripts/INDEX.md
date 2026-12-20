# Script index

One row per script. **Check here before writing a script or a longer command sequence.** Details:
`node <script> --help`. Rules for new scripts: [README.md](README.md).
Status: ✅ ready · 🗓️ planned (with roadmap phase). Don't create a planned script under another name.

## agent/ – work sessions (no dependencies)

| Script | Purpose | Call | Used by | Status |
|---|---|---|---|---|
| `agent/context.mjs` | Session start in one call: STATUS.md, last sessions, git state | `node scripts/agent/context.mjs` | AGENTS.md, session-start | ✅ |
| `agent/session-new.mjs` | Create today's next session folder, print the README template | `node scripts/agent/session-new.mjs <slug>` | session-start | ✅ |
| `agent/session-close.mjs` | Check ERGEBNIS.md, append the row to tmp/agents/sessions/INDEX.md (idempotent) | `node scripts/agent/session-close.mjs --topic "…" --result "…" [--status partial]` | session-end | ✅ |
| `agent/md-outline.mjs` | Headings of a Markdown file with line numbers | `node scripts/agent/md-outline.mjs docs/ARCHITECTURE.md --depth 2` | all skills | ✅ |
| `agent/md-section.mjs` | Print one section of a Markdown file ("5.4", "Design pack") | `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "5.4"` | all skills | ✅ |
| `agent/license-header.mjs` | Check or add the SPDX/copyright header in `src/**/*.js\|css` (D55); `npm test` checks the same rule | `node scripts/agent/license-header.mjs [--fix]` | frontend, new files under src/ | ✅ |
| `agent/svg-check.mjs` | SVG allowlist (§12) and size limit; exit 1 on problems | `node scripts/agent/svg-check.mjs <file.svg>… [--max 2048]` | new-pack, frontend | ✅ |
| `agent/bump-version.mjs` | SemVer step per commit from the conventional-commit message (D25); writes package.json + lock; `--kind`, `--dry-run` | `node scripts/agent/bump-version.mjs "feat(core): …"` | AGENTS.md, session-end, release | ✅ |
| `agent/release-push.mjs` | Release push that really deploys (D20): main, then tag `v<package.json>` as its own push, checks tag on origin, waits for pages.yml run and live `app.config.json`; exit 1 on any gap; `--tag` for an older tag stuck locally, `--no-watch`, `--dry-run` | `node scripts/agent/release-push.mjs` | release, context.mjs warning | ✅ |
| `agent/version-hook.mjs` | post-commit hook (`.githooks/post-commit`): D25 bump from the HEAD message, amended into the commit; skips replays, merges, releases, manual bumps, dirty package files; `FLLA_NO_BUMP=1` turns it off (D36) | git runs it | AGENTS.md, session-end | ✅ |
| `agent/install-hooks.mjs` | `git config core.hooksPath .githooks`; quiet outside a checkout | `npm install` (prepare) or `node scripts/agent/install-hooks.mjs` | – | ✅ |
| `agent/render-svg.mjs` | SVG → one PNG: several sizes, light + dark background (headless Chrome) | `node scripts/agent/render-svg.mjs <file.svg> [--sizes 160,48]` | new-pack, frontend | ✅ |
| `agent/e2e-sw.mjs` | E2E in headless Chrome (CDP): service worker install, settings kept across reload (IndexedDB), background pack update at start (new versions stored, old/dropped removed, no pack file requested twice; a pack needing a newer app keeps its old version and triggers the app update), installability (manifest, icons), offline reload, update via About → toast → reload; with and without Trusted Types (§6, §12); works on a copy of `_site` in `tmp/` | `npm run build && node scripts/agent/e2e-sw.mjs` | frontend, review, release | ✅ |
| `agent/e2e-swipe.mjs` | E2E swipe on a revealed flash card with real touch events (CDP, mobile viewport): tap turns the card over and back, next card shows its front, long swipe right/left, short slow drag ignored, fast flick (also after a rest), slanted swipe, vertical drag ignored, swipe before reveal ignored; LTR and RTL; prints the pointer events of a failing case | `node scripts/agent/e2e-swipe.mjs [--width 390]` | frontend, review | ✅ |
| `agent/e2e-design.mjs` | E2E design picker + design font (CDP): Settings → Design lists course choice + designs; font with wrong bytes (CDP Fetch, service worker bypassed) is rejected and the system font stays; after a real reload the choice is kept, the font comes from its hashed pack url, is registered with its weight range and Chrome draws the heading with it (`CSS.getPlatformFontsForNode`); "Match the course" removes it | `node scripts/agent/e2e-design.mjs [--design es] [--family Nunito] [--root _site]` | frontend, new-pack, review | ✅ |
| `agent/e2e-confetti.mjs` | E2E design confetti at the end of a flash-card session (CDP): with motion allowed the layer appears with the design's symbols, is `aria-hidden`, has `pointer-events: none`, falls (`confetti-fall`) and is removed after its lifetime; with `prefers-reduced-motion: reduce` no layer; plus the celebration box (D70: `role=status`, lines, mascot hops only with motion) | `node scripts/agent/e2e-confetti.mjs [--port 8769] [--root src]` | frontend, review | ✅ |
| `agent/e2e-reactions.mjs` | E2E reactions in a round (`ui/react.js`, CDP): a wrong multiple-choice pick shakes the card (`react-shake`) only with motion allowed; the streak mascot is `alt ""` and hops (`celebrate-hop`) only with motion allowed | `node scripts/agent/e2e-reactions.mjs [--port 8771] [--root src]` | frontend, review | ✅ |
| `agent/e2e-speech.mjs` | E2E speech output on flash cards and the listening round in Practice (CDP, stand-in `speechSynthesis` that records what it reads): no API → no Listen button and no listening round; listening reads on start, "Slower" at 0.7, the answer shows the word; axe-core scan (light + dark) on question and answer; device voice announced late (`voiceschanged`) → button appears, reads the term's first form in the pack locale at the saved speed, example button only on a turned card with an example; only online voices → hidden until Settings → online voices; speed slider → rate | `node scripts/agent/e2e-speech.mjs [--port 8773] [--root src]` | frontend, review | ✅ |
| `agent/e2e-topics.mjs` | E2E topic choice of a course (CDP): all topics ticked on an empty device, one topic only → learn card counts just its new cards, last ticked topic locked, focus kept, choice survives a reload, typed test starts, “Learn all topics” restores | `node scripts/agent/e2e-topics.mjs [--port 8772] [--root src]` | frontend, review | ✅ |
| `agent/e2e-backup.mjs` | E2E backup (CDP, D49): reminder toast after 20 learned words (once), Settings → Export downloads `flla-backup-<day>.json` (stores, no packs/meta, `lastBackup` set), wrong file → error text, import after the confirm sheet replaces progress + settings and reloads; clears the profile's IndexedDB first | `node scripts/agent/e2e-backup.mjs [--root _site]` | frontend, review | ✅ |
| `agent/e2e-smoke.mjs` | E2E smoke + axe-core scan (CDP, CI job `e2e`, D74): empty device → start shows Learn, unknown route → `#/learn`, course + level, flash-card session to its end, a multiple-choice and a cloze round in Practice, then test, practice, progress, courses, more, settings, packs, about, privacy; each screen renders, has a clean console and no serious/critical axe finding (WCAG 2.x A/AA) and no horizontal overflow, in light and dark; `--all` fails on every finding; `--rtl` forces `dir="rtl"` on `<html>` (RTL smoke, second CI step) and checks the mirrored tab bar | `npm run build && node scripts/agent/e2e-smoke.mjs [--port 8774] [--root _site] [--all] [--rtl]` | frontend, review, release | ✅ |
| `agent/e2e-split.mjs` | E2E split language pack (CDP, D53): compiles the packs with `splitAbove: 0` into a copy of `src` under `tmp/`; registry lists `translationFiles`, a course loads its base + only its learner language's `tr` file, base holds no translations, the turned flash card shows the merged translation, "Download everything for offline" stores every `tr` file; clean console | `node scripts/agent/e2e-split.mjs [--port 8775]` | frontend, review | ✅ |

## lib/ – shared building blocks (pure, tested in `test/scripts/`)

| Module | Exports | Used by |
|---|---|---|
| `lib/cli.mjs` | `repoRoot`, `helpFrom`, `headerOf`, `fail` | all scripts |
| `lib/license-header.mjs` | `SPDX`, `COPYRIGHT`, `needsHeader`, `hasHeader`, `withHeader` | agent/license-header; test |
| `lib/md.mjs` | `outline`, `section` | md-outline, md-section |
| `lib/sessions.mjs` | `localDay`, `slugify`, `nextSessionId`, `latestSessionId`, `indexRow`, `STATUS_ICONS` | session-new, session-close |
| `lib/svg.mjs` | `checkSvg`, `ALLOWED_ELEMENTS`, `ALLOWED_ATTRIBUTES` | svg-check, validate-packs |
| `lib/packs.mjs` | `checkContrast`, `contrastRatio`, `luminance`, `checkCategoryFiles`, `checkCards`, `checkPackSet`, `checkUiStrings`, `placeholders`, `checkDesignSizes`, `findRemoteUrls`, `CONTRAST_TEXT`/`_NON_TEXT`, `LIMITS` | validate-packs |
| `lib/sbom.mjs` | `buildSbom`, `npmComponents`, `fileComponents`, `integrityToHashes`, `licensesOf`, `npmPurl`, `repositoryUrl` | sbom; later build |
| `lib/changelog.mjs` | `releaseNotes(changelog, version)`: body of `## [x.y.z]`, null if missing/empty | build/release-notes |
| `lib/build.mjs` | `sha256`, `isPrecached`, `precacheList`, `contentVersion`, `stampServiceWorker` | build |
| `lib/pack-diff.mjs` | `snapshot` (files → per pack: version, info (name, locale, levels, categories), card ids, retired, content fingerprint), `checkAgainstBase`, `compareVersions`, `packOf` | validate-packs, pack-report |
| `lib/pack-files.mjs` | `readTree` (dir → Map path → Buffer), `readRef` (same at a git ref) | validate-packs, pack-report |
| `lib/pack-report.mjs` | `packChanges` (added/changed/removed), `overlaps` (new language pack vs. same language: % words, categories, levels), `reportMarkdown` | pack-report |
| `lib/compile.mjs` | `compilePack` (pack → hashed JSON + registry row), `compileRegistry`, `canonicalJson`, `uiCoverage`, `KIND_DIR` | compile-packs |
| `lib/size.mjs` | `BUDGETS`, `checkBudgets`, `formatKb` | check-size |
| `lib/serve.mjs` | `resolvePath` (URL → safe relative path), `contentType`, `devHeaders` | dev-server |
| `lib/semver.mjs` | `parseVersion`, `bumpKind` (commit message → major/minor/patch/null), `bump` | bump-version |
| `lib/workflows.mjs` | `checkWorkflow` (SHA pins, `permissions` (no top-level writes), no `pull_request_target`, `persist-credentials: false`, `--ignore-scripts`) | test/scripts/workflows.test.mjs |
| `lib/legacy.mjs` | `THEMES` (old theme → category id, emoji, names), `WORD_CLASSES` (word list → category, `pos`), `readWordLists` (A1/A2 halves, D52), `expandEnding`, `expandSlashArticles`, `indexIds` (first form wins the id), `splitAnswers`, `slugId`, `readPairs`, `buildDirection` (one direction of the pairs; merges shared forms), `termKeys`, `assignIds` (keeps existing ids), `categoryDocument` | import-legacy |
| `lib/githooks.mjs` | `bumpDecision` (git state → bump kind or skip reason), `BUSY_MARKERS` | version-hook |
| `lib/png.mjs` | `decodePng`, `encodePng` (indexed/RGB/RGBA, best filter, zlib 9), `pngInfo`, `chunks`, `downsample`, `quantize` | icons, shot, test/scripts/manifest.test.mjs |
| `lib/browser.mjs` | `findBrowser` (Chrome/Chromium/Edge, `CHROME` env), `BROWSER_PATHS` | render-svg, e2e-sw, icons, shot |
| `lib/cdp.mjs` | `launchChrome` (headless, throwaway profile; on WSL without a colour emoji font adds the Windows one via `FONTCONFIG_FILE`), `cdp` (send, evaluate, offline, `on` for CDP events, console problems), `startDevServer` (fails if the port is taken or the server dies on start), `until`, `sleep` | e2e-sw, e2e-swipe, e2e-design, e2e-confetti, e2e-topics, e2e-smoke, shot |
| `lib/axe.mjs` | `axeScan(page, name, check, blocking?)` (axe-core via CDP in light + dark, reduced motion, waits for colour fades; notes below `blocking`), `AXE_TAGS` (WCAG 2.x A/AA), `BLOCKING`, `ALL_IMPACTS` | e2e-smoke, e2e-speech |

## agent/templates/

| File | For |
|---|---|
| `session-readme.md` | `tmp/agents/sessions/<id>/README.md` (task, scope, plan), printed by session-new |
| `session-ergebnis.md` | `tmp/agents/sessions/<id>/ERGEBNIS.md` (result and hand-off), skill session-end |

## build/ – pipeline behind `npm run …`

| Script | Purpose | npm script | Status |
|---|---|---|---|
| `build/dev-server.mjs` | local server for `src/` (or `--root _site`), `no-store`, 127.0.0.1; `--port`, `--host`. `/packs/…` compiled on request (compile-packs) when the root has no `packs/` | `npm run dev` | ✅ |
| `build/shot.mjs` | screenshot of a route in headless Chrome: viewport, light + dark side by side in one PNG, `--lang`, `--root _site`, `--ua` (other browser, no beforeinstallprompt), `--voices` (stand-in device voices, so "Listen" shows), `--click <selector>` (repeatable, runs in order; e.g. open a dialog or choose a course; waits until no `aria-busy`; a click that saves state needs one `--theme`, else the dark run starts from the new state); new file under `tmp/shots/` per call. `--manifest` writes `src/screenshots/` (D30): clicks from an empty device to a revealed flash card, no install button. `--social` writes `src/screenshots/social.png` (1200×630 og:image: logo, name, tagline on the default tokens, D81) | `npm run shot -- '#/settings' --width 390 [--theme dark] [--lang de]` | ✅ |
| `build/build.mjs` | `src/` → `_site/` deterministic; stamps `VERSION` + precache list (SHA-256) into the `// @build:` lines of `sw.js`; compiles packs + registry into `_site/packs/` (compile-packs); then SBOM and size check (`--no-size`). PNG icons come prebuilt from `npm run icons` | `npm run build` | ✅ |
| `build/sbom.mjs` | SBOM as CycloneDX 1.6 JSON: shipped files with SHA-256, npm packages (dev = `excluded`), "no other runtime deps"; deterministic. Packs: phase 2 | `npm run sbom [-- --root _site] [-- --out -]` | ✅ |
| `build/release-notes.mjs` | notes of a release tag from its `CHANGELOG.md` section (`lib/changelog.mjs` `releaseNotes`); exit 1 if the tag ≠ `v` + package.json version or the section is missing/empty | `node scripts/build/release-notes.mjs --tag vX.Y.Z` (pages.yml job release) | ✅ |
| `build/check-size.mjs` | size budgets (ARCHITECTURE §15), gzip level 9; exit 1 if over; `--root` (default `_site`) | `npm run size` | ✅ |
| `lint/no-dom-sinks.grit` | Biome plugin (GritQL): bans `innerHTML`/`outerHTML` writes, `insertAdjacentHTML`, `setHTMLUnsafe`, `createContextualFragment`, `document.write(ln)`, `(new) Function`, string `setTimeout`/`setInterval`; test `test/scripts/lint.test.mjs` | `npm run lint` (`npm run format` fixes format + imports) | ✅ |
| `build/compile-packs.mjs` | module: `compileAll({ root, version })` → `{ files: Map "packs/…" → Buffer, registry }`; ui + designs (languages, addons, assets: later); registry checked against its schema | – (used by build, dev-server) | ✅ |
| `build/schemas.mjs` | module: `loadSchemas()` (ajv 2020, all `schemas/*.schema.yaml` by file name), `validatorFor(ajv, kind)` → error lines, `SCHEMA_FOR`; test `test/scripts/schemas.test.mjs` | – (used by validate-packs) | ✅ |
| `build/validate-packs.mjs` | all packs under `packs/` (`--root`): schema, then `lib/packs.mjs` (ids, category files, addon/extends, design exists, contrast §5.4, placeholders vs `ui/en`, `/` warning, no remote URLs outside `sources`) + mascot via `lib/svg.mjs` + raw sizes; warning for UI locales under 100 % of en; `--base <ref>`: against a git ref via `lib/pack-diff.mjs` (CI on PRs); exit 1 on errors | `npm run validate [-- --base main]` (part of `check`) | ✅ |
| `build/pack-report.mjs` | pack PR check: runs validate-packs (`--base`), writes Markdown to `$GITHUB_STEP_SUMMARY` (or `--summary`/stdout): changed packs, version, gzip size + coverage from `_site` registry, errors/warnings, advisory overlap hint for a new language pack; exit = validate's | `npm run build && node scripts/build/pack-report.mjs --base main` (CI on PRs) | ✅ |
| `build/import-legacy.mjs` | cards and word lists of ¡Vamos!/Cheerio! (`src/**/woerter.js`, `woerter-extra.js`, `wortlisten-daten.js`, `beispielsaetze.js` of a checkout; spanish-learning-app branch `feature/oberflaeche`) → `languages/es`, `languages/en` and the reverse `languages/de` (D35); keeps ids, reports cards gone from the source (→ `retired`), updates `categories` in pack.yaml, formats with Biome; `--dry-run`. Raise pack `version` by hand | `node scripts/build/import-legacy.mjs --es ../spanish-learning-app --en tmp/english-learning-app` | ✅ |
| `build/new-pack.mjs` | scaffold a pack that validates right away: `language <locale>` (pack.yaml + greetings with one TODO card), `addon <lang>-<slug>` (base must exist, slug no category of it), `design <id>` (tokens of `default`), `ui <locale>` (app.name set, other en keys commented out); version 0.1.0, minApp = app version; never overwrites; `--author`, `--root` | `npm run new-pack -- <kind> <id> [--author <handle>]` | ✅ |
| `build/icons.mjs` | PNG icons (192 any, 512 maskable, 180 apple-touch) from `src/icons/logo.svg`: 4× render in headless Chrome, downsample, 128-colour palette; writes `src/icons/.logo.sha256` (test fails when the logo changed without new PNGs); `--colours`. Run by hand, PNGs are committed | `npm run icons` | ✅ |
| `build/shot.mjs` | screenshot of an app route (light/dark, width) for visual checks | `npm run shot -- '#/learn'` | 🗓️ phase 2 |
