---
id: arb-waph
status: closed
deps: []
links: []
created: 2026-10-19T00:07:49Z
type: craft
priority: 3
assignee: Adam Gross
tags: [craft, tests]
machine: adams-imac
agent: claude
started-at: 2026-12-24T05:37:17Z
activity-at: 2026-12-24T05:37:17Z
closed-at: 2026-12-24T05:37:18Z
---
# Check canon tables of contents against their headings

Each canon entry lists toc items with #ids that must match heading ids in its MDX body, and nothing verifies it.

## Acceptance Criteria

A test fails when a toc fragment has no matching id in the rendered page.


## Note 2026-12-24T05:36:28Z

Settled by the redesign: npm run verify:dist fails when a link points at a missing place in a page (99a7323).

## Result

2026-12-24T05:37:18Z verify:dist fails when a link points at a missing place in a page (99a7323)
