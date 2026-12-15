# Roadmap

Each phase ends with a green `npm run check`. Details per item: [ARCHITECTURE.md](ARCHITECTURE.md) (§ numbers).
`[x]` done · `[ ]` open. Agents tick items in the `session-end` skill.

## Phase 0 – Foundation ✅
- [x] Architecture (`docs/ARCHITECTURE.md`)
- [x] Agent rules (`AGENTS.md`, `CLAUDE.md`) and skills (`.claude/skills/`)
- [x] Session log (`docs/STATUS.md`, `docs/sessions/`)
- [x] Reusable scripts: `scripts/` with README.md + INDEX.md; agent helpers (context, session-new/close, md-outline/section, svg-check, render-svg) + tests
- [x] README (en, de), logo, SECURITY.md, CONTRIBUTING.md, FUNDING.yml, .gitignore

## Phase 1 – Skeleton and CI
- [ ] `package.json` (type module, engines, scripts: dev, test, check, build, validate, new-pack, size), lockfile
- [ ] `scripts/build/dev-server.mjs` (no deps, network-first), `scripts/build/build.mjs` (copy + version stamp), `scripts/build/check-size.mjs`
- [ ] Biome config (incl. a ban on `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`)
- [ ] `.github/workflows/ci.yml`: check on PRs and pushes (SHA-pinned actions, least privilege)
- [ ] `.github/workflows/pages.yml`: build and deploy to GitHub Pages
- [ ] Security: `dependabot.yml`, `codeql.yml`, `security.yml` (npm audit + OSV → issue), `scorecard.yml`
- [ ] `CODEOWNERS`, issue templates (bug, idea, new language), PR template, `CODE_OF_CONDUCT.md`
- [ ] Repo settings (maintainer): Pages via Actions, secret scanning + push protection, private vulnerability reporting, branch protection

## Phase 2 – Pack system (§5)
- [ ] Schemas in YAML: common header, language, category, grammar, addon, design, ui, registry
- [ ] `scripts/build/validate-packs.mjs`: ajv + semantic checks (ids, extends, placeholders, contrast, SVG via `scripts/lib/svg.mjs`, sizes, licenses, base-branch diff)
- [ ] Compiler + registry `packs/index.json` (hash URLs, coverage)
- [ ] `scripts/build/new-pack.mjs` (scaffold from examples)
- [ ] First packs: `ui/en`, `ui/de`, `designs/default`, `languages/es` (+ `designs/es`) – content per Q4
- [ ] Pack author guide in CONTRIBUTING.md

## Phase 3 – Learning core (§7, §8)
- [ ] `core/answer-check.js` (rules from packs), `core/scheduler/leitner.js`, card selection
- [ ] Exercise generators: multiple choice, typing, cloze, listening, verb forms
- [ ] Storage interface: `storage/idb.js`, `storage/memory.js`, migrations
- [ ] Backup export/import (+ ¡Vamos!/Cheerio! import)
- [ ] Unit tests ≥ 90 % lines in `core/`

## Phase 4 – App shell and UI (§10, §11)
- [ ] `index.html`, router, tab bar, theme (tokens, light/dark/system), i18n `t()`
- [ ] Onboarding (language detection, course, level)
- [ ] Views: learn (cards), test, practice, progress, settings, about, privacy
- [ ] Default design in the logo colors, humor texts, empty states; a11y pass (keyboard, screen reader, RTL)
- [ ] `npm run shot` (headless screenshot for cheap visual checks)

## Phase 5 – Offline, install, updates (§5.7, §6, §13)
- [ ] `sw.js` (precache, versioned caches, update flow), pack cache + SHA-256 check
- [ ] App and pack update toasts, pack manager view
- [ ] Install button for all platforms, manifest, PNG icons from `logo.svg`, screenshots

## Phase 6 – Gamification (§9)
- [ ] XP, daily goal, streak + freezes, ranks
- [ ] Badges (data-driven), sticker album, celebrations, weekly recap, calm mode

## Phase 7 – Hardening and 1.0 (§12, §15, §16)
- [ ] CSP + Trusted Types, SVG sanitizer, import validation
- [ ] E2E on Chromium/Firefox/WebKit + axe; Lighthouse ≥ 95; size budgets in CI
- [ ] Privacy page + `PRIVACY.md`, donate link, About page
- [ ] `languages/en-GB` + `designs/en-GB` (Cheerio!); UI languages fr, es, it
- [ ] CHANGELOG, `v1.0.0`, German docs synced

## Later
- FSRS scheduler; sentence builder, dictation, dialogues, matching pairs, speed round
- More languages (fr, it, pt-BR, nl, pl, tr, uk, sv, ja, zh, ar, he …) and add-ons
- Microsoft Store / Google Play (TWA) builds; optional sync via a user-chosen file
