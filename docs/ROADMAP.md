# Roadmap

Each phase ends with a green `npm run check`. Details per item: [ARCHITECTURE.md](ARCHITECTURE.md) (§ numbers).
`[x]` done · `[ ]` open. Agents tick items in the `session-end` skill.
Order (D18): first a small app learners can use on GitHub Pages (Phase 2), then breadth (Phase 3),
then extras (Phase 4). What a phase does not list waits for a later one.
Releases are not tied to phases: the maintainer releases whenever a look at the live app helps (skill `release`).

## Phase 0 – Foundation ✅

- [x] Architecture (`docs/ARCHITECTURE.md`)
- [x] Agent rules (`AGENTS.md`, `CLAUDE.md`) and skills (`.claude/skills/`)
- [x] Session log (`docs/STATUS.md`, `tmp/agents/sessions/`)
- [x] Reusable scripts: `scripts/` with README.md + INDEX.md; agent helpers (context, session-new/close, md-outline/section, svg-check, render-svg) + tests
- [x] README (en, de), logo, SECURITY.md, CONTRIBUTING.md, FUNDING.yml, .gitignore

## Phase 1 – Skeleton and CI

- [x] `package.json` (type module, engines, scripts: dev, test, check; build, validate, new-pack, size follow with their scripts), lockfile
- [x] `scripts/build/dev-server.mjs` (no deps, network-first)
- [x] `scripts/build/build.mjs` (copy + version stamp), `scripts/build/check-size.mjs`
- [x] Biome config (incl. a ban on `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`)
- [x] `.github/workflows/ci.yml`: check on PRs and pushes (SHA-pinned actions, least privilege)
- [x] `.github/dependabot.yml` (npm + GitHub Actions, weekly, grouped): keeps the pinned SHAs current
- [x] Repo rename to `free-language-learning-app.github.io` (D19): Pages URL is now the root
- [x] `.github/workflows/pages.yml`: build and deploy to GitHub Pages on release tags only (D20)
- [x] SBOM: `scripts/build/sbom.mjs` (CycloneDX 1.6, deterministic), `npm run sbom` (D21); into the build with `build.mjs`
- [x] GitHub release with the SBOM created by `pages.yml` (job `release`, notes from CHANGELOG, D37)
- [x] Repo settings (maintainer): Pages via Actions (`github-pages` environment: tags `v*` only), secret scanning + push protection, private vulnerability reporting, branch protection
- [x] Org setting (maintainer): members cannot create Pages sites, so no other site shares the app's origin (§12, D19)

## Phase 2 – First learnable version (§5, §7, §8, §10, §12)

Goal: on GitHub Pages, a learner picks Spanish, flips cards and takes the typed test, also offline.

- [x] Schemas in YAML for v0.1: common header, language, category, addon, design, ui, registry (`scripts/build/schemas.mjs`, D24)
- [x] `scripts/build/validate-packs.mjs`: ajv + semantic checks (ids, placeholders, contrast, sizes, licenses, `/` warning)
- [x] validate-packs against the base branch on PRs: removed card ids need `retired`, a changed pack raises `version`
- [x] Compiler + registry `packs/index.json` for `ui` + `designs` (`scripts/build/compile-packs.mjs`, build + dev server)
- [x] Compiler: language and addon packs with categories, design assets (mascot, font)
- [x] First packs: `ui/en`, `ui/de`, `designs/default` (logo colors)
- [x] `languages/es`, `languages/en` and the reverse `languages/de` from ¡Vamos!/Cheerio! (D35)
- [x] `core/`: answer check (rules from packs), Leitner scheduler, card selection, `designCss`, pack compatibility (`minApp`); ≥ 90 % lines
- [x] Storage interface: `storage/idb.js`, `storage/memory.js` (settings theme + UI language persisted)
- [x] App shell: `index.html` with CSP, router, `t()`, theme (constructed stylesheet, light/dark/system), pack download with SHA-256 check
- [x] Trusted Types policy `flla-sw` (guarded) with `sw.js`
- [x] Course choice: course list (language pack × learner language, coverage shown), course overview (topics, cards per level), `#/courses`
- [x] Onboarding level pick, learn view (flashcards)
- [x] Test view (typed test)
- [x] Swipe gestures for flashcards
- [x] `sw.js` (precache, versioned caches, `updateViaCache: 'none'`, update toast), pack cache + SHA-256 check
- [x] Manifest + PNG icons from `logo.svg` (`scripts/build/icons.mjs`)
- [x] `npm run shot` (headless screenshot for cheap visual checks)
- [x] Release v0.1.0 – app shell preview, no course yet (CHANGELOG)
- [x] Release v0.20.0 – first learnable version (number follows D25: every `feat` raises the minor version)

## Phase 3 – Several languages and quality (§5.7, §6, §7, §11, §13, §16)

- [x] `ui/de`, second language pack (es, en, de), UI language detection (`pickLocale`) and switch in settings
- [x] Pack manager view, pack update flow (registry polling, `autoUpdatePacks`, `minApp` rule); remove old pack versions from `flla-packs` (D47)
- [x] E2E for the pack update at start
- [x] Registry `changes` in a toast; "N updates" badge when auto-update is off
- [x] E2E for `needsApp`
- [x] Settings, about, privacy page + `PRIVACY.md`, donate link
- [x] Gentle donation hint after milestones (§14; needs streaks)
- [x] Settings: "Delete all my data" (IndexedDB + pack cache, with confirmation); `requestPersistence()` in core (call after the first learning session is still open)
- [x] Backup export/import with 30-day reminder (D49)
- [x] Word lists of ¡Vamos!/Cheerio! as one topic per part of speech (A1/A2, D52)
- [x] ¡Vamos!/Cheerio! progress import: export button in ¡Vamos! (Cheerio! had one), merge on import (D56)
- [x] Storage migrations (`meta.dbVersion`)
- [x] Speech output on cards (Web Speech API, speed slider; D73)
- [x] Install button for all platforms (manifest screenshots done, D30)
- [x] Size budgets in CI (`npm run check` → build → `check-size.mjs`)
- [x] E2E smoke test + axe scan in CI (`scripts/agent/e2e-smoke.mjs`, job `e2e`, D74)
- [x] Schema for grammar tables (§5.2) with the verb-forms exercise (D75)
- [x] Validator: base-branch diff (retired ids, version bump, D39)
- [x] `scripts/build/new-pack.mjs`; pack author guide in CONTRIBUTING.md
- [x] validate-packs: warn about leftover `TODO` markers from `new-pack` in pack data (pack PR report shows it)
- [x] Pack PR check (GitHub Action): when a PR adds or changes a pack, check it as far as possible automatically (schema, ids and `retired`, version bump, license/authors/sources, no remote URLs, size budget, translation coverage) and post a summary as job summary or PR comment (least privilege, no `pull_request_target` + PR checkout). Plus an overlap hint (advisory, never failing): same target language as an existing pack → share of matching words/categories/levels → suggest a PR to the existing pack, an addon, or confirm a separate pack (e.g. a regional variant)
- [x] Security: `security.yml` (Trivy: dependencies + secrets, D38)
- [x] Security: `codeql.yml`, `scorecard.yml` (D59)
- [x] First code-scanning findings fixed (all CodeQL incl. log injection, Scorecard security policy)
- [x] `CODEOWNERS` (D57)
- [x] Issue templates (bug, idea, new language), PR template, `CODE_OF_CONDUCT.md`
- [x] Release v0.31.0 – interim: pack manager, backup, privacy page, word lists, license headers
- [x] Release v0.36.7 – interim: CodeQL fixes, e2e port check (tag pushed late, see session 44)
- [x] Release v0.75.0 – listening exercise, past tenses, link previews, "Recommend the app", `new-pack`
- [x] Release v0.77.0 – fix: Install button hides after installation on Chrome Android (D82)
- [x] Release v0.79.1 – flashcards with swipe in four directions, edge buttons, undo, counter
- [x] Release v0.91.0 – cheekier mascot, `party`/`smug` moods (D90)
- [x] French language pack `fr` 0.1.0 (A1, 12 path topics, present tense; translations de + en)
- [x] French 0.2.0: A2 cards, numbers, time of day, word-class lists (verbs, nouns, adjectives, adverbs, prepositions, pronouns)
- [x] Topic `time` (times of day, telling the time, weekdays) in all language packs
- [x] French 0.3.0: A2/B1/B2 in the path topics, passé composé + imparfait; reverse direction `tr.fr` in the de pack for the A1 path topics (de 1.8.0)
- [x] French 0.4.0: added `toilet` (A1–B2), `interjections` (A1–A2), and `conjunctions` (A1–A2) (+78 cards)
- [x] French: `tr.fr` in the de pack beyond A1 (`build/card-translations.mjs`) – 100 % across A1–C2 (`de` 1.19.0, 236.6/250 KB gzip)
- [ ] French: native-speaker review (fr pack and `tr.fr` in de; maintainer)

## Phase 4 – Fun and more exercises (§5.4, §8, §9)

- [x] Design packs with mascot, humor texts, optional font (`FontFace`); `designs/es` ✓ (design follows the course, D45); design picker ✓ (D46); SVG check in the validator ✓; a design with a real font ✓ (Nunito in `designs/es`)
- [x] Language pack in memory: one download per course change (`core/pack-cache.js`)
- [x] Humor texts and empty states in the default design (level names, `empty`, `cheers`/`comfort` per UI language shown in tests, D58)
- [x] Situational lines: streak, comeback, greeting by time of day and after a break (D84)
- [x] Small reaction animations (wrong answer, streak; D85)
- [x] Flashcard centered on phones, mascot above it with a mood after each rating (D86)
- [x] Exercises: multiple choice ✓ D76, cloze ✓ D77, listening ✓ D79, verb forms (grammar tables ✓ D75; de Präteritum ✓ + Futur I ✓, en past simple ✓ + present perfect ✓, es imperfecto ✓, fr passé composé ✓ + imparfait ✓)
- [x] Progress view: daily goal, streak, review calendar, hard words, statistics (D87)
- [x] Gamification: streak + freezes on the learn card ✓ (D60); XP + daily goal ✓ (D62); daily-goal setting ✓; badges (data-driven) ✓ (D63, first set; event badges night owl, early bird, perfect test ✓ D67); weekly recap ✓ (D64); calm mode ✓ (D65); ranks per course ✓ (D68); sticker album ✓ (D69); celebrations ✓ (D70); WebAudio sounds opt-in ✓ (D71)
- [x] Choose the topics of a course: checkboxes in the course overview, flashcards and typing test learn only those (D61)
- [x] Learning path on the learn page: suggested topic to start or go on, next steps, one-tap topic choice (pack field `path`, D88)
- [x] New topics in de/en/es: housework, meeting people and small talk, family conflict, dating and going out
- [x] Mascot reacts cheekier and funnier to results (tone of D84 lines agreed with the maintainer: "frecher und witziger")
- [x] Topic "swear words": a few common ones, mild examples, register shown in the translation (CONTRIBUTING "No offensive content")
- [ ] More everyday topics (proposals): doctor and pharmacy, authorities and paperwork, flat hunting and landlord, emergencies, phone calls and appointments, bank and money, asking the way, giving opinions, school and parents' evening, neighbours

## Phase 5 – Hardening and 1.0 (§12, §15, §16)

- [x] RTL smoke test + horizontal-overflow check in CI (`e2e-smoke.mjs --rtl`)
- [ ] E2E on Firefox/WebKit (needs a dev dependency, waiting for a decision); Lighthouse ≥ 95
- [ ] Accessibility pass (keyboard, screen reader, RTL, text zoom)
- [ ] `languages/en-GB` + `designs/en-GB` (Cheerio!); UI languages fr, es, it
- [ ] CHANGELOG, `v1.0.0`, German docs synced

## Phase 6 – Motivation and long-term fun ([IDEEN.md](IDEEN.md))

Prioritized order from [IDEEN.md](IDEEN.md): offline-first, no accounts/servers/tracking, no dark patterns,
data-only pack extensions, and fully compatible with calm mode.

### Priority 1 – Quick wins

- [x] Quick round (surprise mix): prominent start button (~3 min) mixing 10–12 due cards + 2–3 new words across existing exercise types (listening, multiple choice, cloze, typing, verb forms); uses existing `core/exercises/` generators and Leitner scheduler, no pack changes
- [x] Gentle comeback after a break: after ≥ 5 inactive days, offer a friendly 10-known-cards restart instead of an intimidating due count and spread the remaining backlog over the following days (`core/` card selection)
- [x] Crack hard words (5-card round): targeted mini-round for the 5 toughest words with progressive scaffolding (listen + mnemonic/example → cloze → typed); 3 correct answers in a row mark a word as "cracked" with mascot reaction
- [x] Personal mnemonic per card: "My mnemonic" text field on the card back, stored locally in IndexedDB and included in JSON backups (pairs with "My own words" in Later)
- [x] Weekly goal mode & intensity levels: optional weekly goal (e.g. 4–5 study days/week) alongside the daily streak, plus a quick daily-intensity switch (light: 5 / normal: 15 / ambitious: 30 cards; `core/gamification.js` + `settings.js`)

### Priority 2 – Expansion

- [x] Sentence builder (word tiles) & matching pairs: assemble a card's `example` sentence from shuffled word tiles (one-handed, trains word order) and match 5–6 target ↔ learner word pairs (optional personal best, no countdown pressure); works with existing cards
- [ ] Context shift from Leitner box 3: boxes 0–1 test single words, while cards from box 3 onward automatically switch to richer context (example sentence as cloze or listening)
- [ ] "Aha" cards – mnemonics, false friends & mini culture notes: optional pack fields (`mnemonic`, `falseFriend`, `note`) shown on the card back or occasionally as a "Did you know?" card between exercises, then rolled out across language packs
- [ ] Commuter / hands-free audio mode: listen-only session (speak word → 3 s pause → translation + example → next card) with large Play/Pause/Repeat controls and Media Session API support for headphone buttons
- [ ] Local weekly challenges & tangible progress: 1–2 small data-driven weekly tasks generated locally (hidden in calm mode), plus a 12-week learning heatmap (inline SVG) and everyday milestones on `#/progress` and weekly recap
- [ ] Topic bundles ("holiday crash course"): curated 4–5 topic bundles for concrete occasions (e.g. "14-day holiday", "home & daily life"), one-tap activation via optional `bundles` field on top of topic selection (D61)
- [ ] Shareable 10-word challenges without a server (URL hash): encode 10 card IDs + pack ID + score in a compact `#challenge=...` link via Web Share API so friends play the exact same round locally and compare results, plus optional shareable weekly-recap card

### Priority 3 – Vision

- [ ] Interactive mini-dialogues ("everyday missions"): 4–6-line everyday dialogues per topic with gap-fill or reply choices and full speech playback, suggested once ~60 % of a topic is known (optional `dialogues` field or addon pack)
- [ ] Unlockable mascot extras: small cosmetic SVG accessories (< 1 KB each in design packs, e.g. sunglasses, coffee cup, beret, scarf), extra color accents, or bonus lines unlocked via ranks, badges, or sticker rows (local, optional in calm mode)
- [ ] Confusable pairs training & FSRS scheduler: side-by-side comparison and alternating drill when two words are repeatedly mixed up or marked `confusableWith` in packs, plus FSRS scheduler for more efficient long-term review intervals

## Reach – getting known (alongside the phases)

Order matters: first a good first impression (preview, honest README), then people. No paid ads, no
tracking, no social-network accounts. Everything visible outside the repo is the maintainer's call.

- [x] R1 Repo: `description` + OpenGraph tags, `<noscript>` intro, `robots.txt` + `sitemap.xml`; README (en/de) with screenshots, "works today" vs "coming for 1.0", status badge
- [ ] R2 Maintainer: repo description + topics, labels incl. `good first issue`, 3–5 starter issues (UI translation fr/es/it, new language pack); Google Search Console + Bing Webmaster (verification file goes into `src/`)
- [x] R3 App: "Recommend the app" via Web Share API (`navigator.share`, copy-link fallback), calm place (About, weekly recap), no prompt after every exercise
- [ ] R4 After 1.0, maintainer: AlternativeTo, awesome lists, privacy/Linux blogs, forum.language-learners.org, adult-education and DaF courses, one Show HN; then store builds (see Later); OER directories only after checking the pack content license

## Later

- Dictation, speed round
- ~~Language packs split per learner language (§5.6)~~ – done 2026-12-16 (D53)
- More languages (fr, it, pt-BR, nl, pl, tr, uk, sv, ja, zh, ar, he …) and add-ons
- Microsoft Store / Google Play (TWA) builds; optional sync via a user-chosen file
- My own words: add cards of your own (term, translation, example) to a local "My words" list that is learned and tested like a pack, stays on the device and goes into the backup/export
- Look up a word: an optional link that opens an online translator or dictionary in the browser (the learner leaves the app; no API calls, no data sent by the app). A built-in translation service (e.g. Google Translate API) stays out: it would send words to a third party at runtime
- Writing practice beyond the typed test: tracing and handwriting of letters for non-Latin scripts (ja, zh, ar, he, uk …) on a canvas, checked on the device
