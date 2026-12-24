---
id: arb-0d248d
status: closed
deps: []
links: []
created: 2026-12-24T04:10:00Z
type: craft
priority: 1
tags: [principal-review]
risk: local
mode: standard
owns: []
plan: 373b99401596926112e87a2f2ddb088194f5a5cf7eb47ac83337d603dd8a8864
machine: adams-imac
agent: claude
started-at: 2026-12-24T04:35:48Z
activity-at: 2026-12-24T04:45:48Z
closed-at: 2026-12-24T04:45:49Z
---
# One module answers window, part of day and moon for a time and place

Review: docs/arch-review/2026-12-23.md. Foundation 3. Replaces the month seasons and the clock hours on Today.

## Acceptance Criteria

Unit tests cover each boundary

## Verify

~~~sh
npm test
~~~

## Verification

2026-12-24T04:45:48Z by self, 1 checks, exit 0

Tree cd4e3244ade26acaf6356c427c65d793103daac0
Snapshot 37bb14003f99abd9ddadbaba90abdfc4488156a0af7dd38bb73e942b266947bf

Receipt 6d22139a2ec21e1dc707581c75690aa73a2284e831cb031630f7e60c465baeab

## Result

2026-12-24T04:45:49Z src/lib/hour.ts is the one clock for the window, the season and the part of day.
