# Review checklist

## A Security
- No HTML sinks: `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `setTimeout("…")`.
- Pack and import data reach the DOM only through `textContent`/attributes from an allowlist; `href` only `https:`.
- CSP meta unchanged or stricter; no inline scripts/styles/handlers; Trusted Types policy only for the SW URL.
- SVG from packs via `<img>` only; the sanitizer allowlist is not widened without a reason.
- Backup import: size limit, structure check, no prototype pollution (`__proto__`, `constructor`).
- Registry/pack downloads: SHA-256 checked before use; same origin only.

## B Privacy
- No new third-party request (fetch, img, font, script, link prefetch). Check `connect-src` and `sw.js`.
- Data leaving the device (online voices, speech recognition) only after opt-in with an explanation.
- No identifiers, fingerprinting or analytics; nothing logged to the console that contains learner data.

## C Offline, PWA, updates
- New files are in the precache list (or loaded as packs); cache names versioned; old caches deleted.
- Update flow: no forced reload mid-exercise; "waiting" worker handled; registry fetch network-first.
- Install button logic per platform still right (ARCHITECTURE §13); manifest valid.

## D Packs and schemas
- Schema changes: backwards compatible or `schema` version + migration in build; examples updated.
- Card ids stable; `retired`/`replacedBy` for removals; version bumped.
- Validator: new rules have tests; error messages say file, path and fix.

## E Correctness and tests
- Core logic pure and tested (edge cases: empty lists, time zones/day boundaries, leap days, box limits).
- Async/IndexedDB: transactions complete, errors surface to the user in plain words.
- Migrations: tested from every older `dbVersion`.

## F i18n and RTL
- No literal UI strings; new keys in `en.yaml` + `de.yaml`; placeholders/plurals right.
- `Intl` for numbers and dates; logical CSS properties; `lang`/`dir` set.

## G Accessibility
- Semantic elements, labels, focus order and visible focus, `aria-live` for results, targets ≥ 44 px.
- Contrast via tokens; `prefers-reduced-motion` respected; works with keyboard only.

## H Size and performance
- Budgets (ARCHITECTURE §15) still met; no new runtime dependency; images/SVG minified.
- No work on every frame; large lists rendered lazily; IndexedDB reads batched.

## I UX and tone
- Simple: one main action per screen; empty and error states helpful and friendly.
- Humor kind, short, localized; never mocks the learner; calm mode respected.

## J CI and supply chain
- Actions pinned to SHAs; `permissions` minimal per job; no `pull_request_target` with PR checkout.
- `npm ci --ignore-scripts`; lockfile changes explained; Dependabot config covers npm + actions.

## K Docs and scripts
- ARCHITECTURE/README/CONTRIBUTING in line with the change; decisions in §18; session docs written.
- New or changed scripts: header comment (Usage/Example/Used by), logic in `scripts/lib/` with tests,
  row in `scripts/INDEX.md`; no twin of an existing script.
