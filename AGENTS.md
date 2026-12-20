# AGENTS.md – Free Language Learning App

Name: **Free Language Learning App** (no invented brand names or mascots for the app itself). Storage/cache prefix: `flla`.

Free, open-source, offline-first language-learning PWA. Vanilla JS, zero runtime dependencies,
GitHub Pages. Content comes as YAML packs (language, addon, design, ui) checked by `schemas/`.
Architecture: `docs/ARCHITECTURE.md`. Never read it whole: `node scripts/agent/md-outline.mjs docs/ARCHITECTURE.md`,
then `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§ or heading>"`.

## Every session
1. Pure questions (no file changes) need neither `session-start` nor `session-end`.
2. Claude Code / Antigravity: skill **`session-start`** with the user's task, or with "weiter" /
   "mach weiter" / "continue" and no task (it takes the next task from STATUS). In Claude Code it
   runs as a Haiku subagent (`session-prep`); in Antigravity it delegates via `invoke_subagent` to
   `Gemini Helium (Medium)`, calls `node scripts/agent/context.mjs` and opens the session folder. Read nothing else up front.
3. Other agents (without skill discovery): run **`node scripts/agent/context.mjs`**, then follow
   `.claude/skills/session-start/SKILL.md`.
4. Task done → skill **`session-end`** before the commit: ERGEBNIS.md, INDEX.md, STATUS.md, ROADMAP.
   A session that changed files never ends without it.

Skills live in `.claude/skills/<name>/SKILL.md` (registered for Antigravity via `.agents/skills.json`).
Other agents: open that file and follow it. In Antigravity, the main agent runs on
**`Gemini Neon (Medium)`** for important work and delegates routine skills/lookups via
`invoke_subagent` to **`Gemini Helium (Medium)`** (see each skill's `Model (Antigravity)` note).

| Skill | Antigravity model | Use when |
|---|---|---|
| `session-start` | Helium (Medium) subagent | start of a session, "weiter", new task |
| `session-end` | Helium (Medium) subagent | task finished, "fertig", "abschließen", before a commit |
| `new-pack` | Helium (Medium) (routine) / Neon (Medium) (grammar/design) | add or change a language, addon, design or UI pack |
| `frontend` | Neon (Medium) (lookups: Helium) | UI/UX, styling, new exercise type, humor texts |
| `review` | Neon (Medium) (diff gathering: Helium) | code review (`diff` / `full` / path), before a release |
| `release` | Neon (Medium) | version bump, changelog, tag, deploy check |

## Scripts: reuse, don't rebuild
- **Before writing a script or a multi-step command, check [`scripts/INDEX.md`](scripts/INDEX.md).**
  Use what is there; extend it with an option rather than writing a twin.
- Anything you'd need again (a check, a conversion, a report) becomes a script under `scripts/` with a
  row in `scripts/INDEX.md` in the same change (rules: `scripts/README.md`). One-off commands stay in the session.

## Token discipline
- One task per session. After the commit, suggest `/clear`: every tool call re-sends the whole conversation.
- Read with Grep and line ranges, not whole files. Don't re-read files already in context.
- Batch independent tool calls in one turn. Keep tool output small (`head`, `tail`, `--stat`, `-q`).
- Use the scripts from `scripts/INDEX.md` instead of writing commands anew; grep `scripts/INDEX.md`
  by keyword instead of reading it whole. Don't paste long logs; summarize.
- Never open large data files whole (`packs/**/categories/*.yaml`, `_site/`, lockfiles). Grep ids/keys.
- Screenshots only when the look matters: `npm run shot` (Phase 2+), small width, new file name each time.
- Docs: targeted edits; replace STATUS.md, append to INDEX.md, never rewrite history.

## Commands
Now: `node --test` (all tests; never pass a folder) · agent scripts from `scripts/INDEX.md`.
From Phase 1 (check `package.json`): `npm run dev` local server · `npm test` · `npm run validate` packs ·
`npm run check` lint + tests + validate + size (**run before reporting done**) · `npm run build` → `_site/` ·
`npm run new-pack -- <kind> <id>`

## Code rules
- ES2022 modules, no framework, **no runtime dependencies**. A new dev dependency needs a reason in the PR.
- `src/core/` = pure logic (no DOM, no globals, `now` passed in) + `node:test` tests in `test/`.
  `src/ui/` = DOM only. New logic goes into core first.
- **No `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`/`eval`/`new Function`.** Build
  DOM with the `el()` helper and `textContent`.
- **No literal UI text in code:** `t('key')`. New keys go into `packs/ui/en.yaml` (reference) and
  `de.yaml`; grep the key prefix, append, don't read the whole file.
- CSS: design tokens only (`var(--accent)` …), logical properties (RTL), touch targets ≥ 44 px,
  visible focus, `prefers-reduced-motion`.
- Code, comments, identifiers, commit messages in English. Comments explain *why*.

## Pack rules
- Packs are **data only**: no JS, HTML, CSS or remote URLs (except `https://` in `sources`).
- **Card ids are stable forever** (progress is stored under them). Removing one needs `retired: replacedBy`.
- A changed pack raises its `version` (patch fix, minor content, major breaking).
- Every pack names `license` and `authors`. Third-party content goes into `sources`.

## Security and privacy (non-negotiable)
- No requests to third parties at runtime: no CDN, no external fonts, no analytics, no trackers.
- Keep the CSP strict; never add `unsafe-inline`/`unsafe-eval`. Anything that sends data off the device
  (online voices, speech recognition) is opt-in with an explanation.
- Learner data stays on the device. Never commit secrets, personal data or real learner exports.
- Workflows: actions pinned to SHAs, least-privilege `permissions`, never `pull_request_target` + PR checkout.

## Git and docs
- Commit only when the user asks; ask before every push (except skill `release`: starting it is the consent). Branch off `main` for features.
  Conventional commits in English (`feat(packs): …`, `fix(core): …`, `docs: …`).
- **Every commit raises the app version (SemVer, D25) – automatically:** the post-commit hook in
  `.githooks/` (on after `npm install`, D36) amends `package.json` + `package-lock.json` into the commit.
  feat → minor · everything else → patch · breaking → major (minor while 0.x) · `chore(release)` → none.
  Don't bump by hand; the hook says "version: …" after each commit (no hook? `node scripts/agent/install-hooks.mjs`).
  Tags and deploys stay with skill `release`.
- Public docs (README, CONTRIBUTING, ARCHITECTURE, ROADMAP, SECURITY) in English. `README.de.md` is synced
  at releases or when asked. **Session docs (`docs/STATUS.md`, `tmp/agents/sessions/`) in German.**
- Architecture decisions: one line in ARCHITECTURE §18 (D-number), details in the session's ERGEBNIS.md.

## Talking to the maintainer
German, short (≤ 15 lines unless asked). Say what was checked and how. Ask before anything that is hard to
undo or visible outside the repo (push, release, repo settings, `gh` writes); skill `release` counts as asked.
