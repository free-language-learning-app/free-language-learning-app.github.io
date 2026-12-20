---
name: frontend
description: Rules and steps for UI work on the Free Language Learning App – views, components, styling with design tokens, accessibility, humor texts, and adding a new exercise type or learning method. Use for any change under src/ui/, src/styles/ or src/index.html, for "Oberfläche", "Design", "Übung hinzufügen", "Lernmethode".
---

# Frontend work

**Model (Antigravity):** Important task → run in the main agent (`Gemini Neon (Medium)`). Pure
lookups (grepping tokens/UI keys, reading views) may be delegated via `invoke_subagent`
(`TypeName: "research"`, `Model: "Gemini Helium (Medium)"`).

Read only the view/component you touch, the token names (`grep -o "\-\-[a-z-]*" src/styles/tokens.css | sort -u`)
and the UI keys you need (`grep "^  <prefix>\." packs/ui/en.yaml`).

## Structure
- Logic first in `src/core/` (pure, `now` passed in, unit-tested). The view only renders and wires events.
- Components are functions that return elements: `el(tag, props, ...children)`, text via `textContent`.
  Never `innerHTML` & co. Events via `addEventListener`; clean up on view change.
- New JS/CSS file under `src/`: `node scripts/agent/license-header.mjs --fix` (SPDX/copyright header, D55; `npm test` fails without it).
- Routes in `ui/router.js` (`#/…`). A view exports `render(root, ctx)` and returns `cleanup()`.
- State changes go through core functions + storage, never straight into IndexedDB from a view.

## Text and humor
- Every visible text: `t('area.key')`; add it to `packs/ui/en.yaml` + `de.yaml` (append to the group).
- Tone: friendly, self-ironic, short; joke about the language or the mascot, never about the learner.
  Mascot lines and cheers come from the design pack.

## Style and accessibility (WCAG 2.2 AA)
- Only tokens (`var(--accent)`, `--radius` …); no raw colors in `base.css`. Logical properties
  (`margin-inline`, `inset-inline-start`) for RTL.
- Semantic HTML first (`button`, `label`, `fieldset`, `dialog`); ARIA only to fill gaps. Feedback in
  `aria-live="polite"`. Targets ≥ 44 px, `:focus-visible`, keyboard shortcuts documented in the footer.
- Animation only behind `@media (prefers-reduced-motion: no-preference)`.
- Learning content gets `lang="<target>"`; the input field gets `autocapitalize="off" spellcheck="false"`.

## New exercise type
1. Generator `src/core/exercises/<name>.js`: `create(cards, rng, now) → task`, `grade(task, answer) → result` + tests.
2. View `src/ui/views/practice/<name>.js`; strings `practice.<name>.*`; entry in the practice menu.
3. XP/badges via `core/gamification.js` (no logic in the view).
4. E2E smoke test in `test/e2e/` (Phase 3+). ARCHITECTURE §8: add it to the list.

## Checking
`npm run check`. Icons/SVGs: `node scripts/agent/svg-check.mjs <file>` + `node scripts/agent/render-svg.mjs <file>`.
Before writing a helper script: `scripts/INDEX.md`. Visual check only if the look changed: `npm run shot -- '#/route' --width 390`
(light + `--dark`), read each PNG once under a new file name. Offline/update behavior: in DevTools
(Application → Service Workers → Offline) or via E2E, not by guessing.
