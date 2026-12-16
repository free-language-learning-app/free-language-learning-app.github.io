# Security policy

The Free Language Learning App runs entirely in the browser. It has no server, no accounts and no learner data in the cloud.
Security still matters: packs come from contributors, and the app runs on many devices.

## Supported versions

Only the version currently deployed on GitHub Pages (the `main` branch) gets fixes. Installed apps
update themselves.

## Reporting a vulnerability

**Please don't open a public issue.** Report privately through GitHub:
**Security → Report a vulnerability** in this repository (private vulnerability reporting):
<https://github.com/free-language-learning-app/free-language-learning-app.github.io/security/advisories/new>

Please include what you found, how to reproduce it (browser, OS, steps or a proof of concept), and what an
attacker could do with it. English or German are both fine.

What happens next:

- confirmation within **7 days**,
- an assessment and a plan within **14 days**,
- a fix as fast as the severity requires, with credit in the release notes if you like.

## In scope

- the app (`src/`): XSS, CSP bypasses, service worker or cache poisoning, unsafe backup import, data leaks
  to third parties
- packs and their validation (`packs/`, `schemas/`, `scripts/`): content that gets past the checks and
  executes code or breaks the app
- the build and the workflows (`.github/`): supply chain, token permissions

## Out of scope

- reports from automated scanners without a demonstrated impact
- missing HTTP headers that GitHub Pages cannot set (the app uses a CSP `<meta>` tag instead)
- problems in browsers or operating systems themselves

## How the project protects itself

See [ARCHITECTURE.md §12](docs/ARCHITECTURE.md#12-security-and-privacy). In short: data-only packs, strict CSP,
no third-party requests, checksums for packs, Dependabot, CodeQL, Trivy on every PR and weekly (dependencies, secrets),
OpenSSF Scorecard, actions pinned to commit SHAs.
