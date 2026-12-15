---
id: arb-wj6m
status: closed
deps: []
links: []
created: 2026-12-15T22:56:16Z
type: chore
priority: 2
assignee: Adam Gross
external-ref: A04
tags: [hosting, ci]
---
# Retire the Arbora Pages workflow

Keep the GitHub test job and both base-path test suites after the public iMac cutover. Document the servr release from both development machines.

## Acceptance Criteria

GitHub runs the full test gate on pushes to `main` and pull requests targeting it. The workflow has read-only repository permissions. The release runbook uses `servr ship arbora` for public releases.

## Notes

**2026-12-15T22:57:53Z**

Local workflow checks passed for both events, the existing build job, and read-only permissions. `npm run ci` passed 139 unit tests, 8 integration tests, and 60 browser tests at each base path. The first GitHub-hosted CI run follows landing.
