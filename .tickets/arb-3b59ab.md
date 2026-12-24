---
id: arb-3b59ab
status: closed
deps: []
links: []
created: 2026-12-24T04:10:00Z
type: bug
priority: 1
tags: [principal-review]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
machine: adams-imac
agent: claude
started-at: 2026-12-24T04:35:47Z
activity-at: 2026-12-24T04:45:33Z
closed-at: 2026-12-24T04:45:43Z
---
# Every quotation credited to an ancient voice has a checked source

Review: docs/arch-review/2026-12-23.md. Foundation 1. Lines credited to Marcus Aurelius, the Buddha, Aristotle, Rumi and Hafiz were never said by them. Owner approved 2026-12-23: remove lines with no ancient source and credit the Hafiz poems to Daniel Ladinsky.

## Acceptance Criteria

Every passage from an ancient tradition records the page it was checked against, and the build fails without it

## Verify

~~~sh
npm run ci
~~~

## Verification

2026-12-24T04:45:33Z by self, 1 checks, exit 0

Tree cd4e3244ade26acaf6356c427c65d793103daac0
Snapshot 37bb14003f99abd9ddadbaba90abdfc4488156a0af7dd38bb73e942b266947bf

Receipt 058970687e216201da31de3d0e0dfd7229e952e516fd79fc26c8af92226fa4ad

## Result

2026-12-24T04:45:43Z 240 of 244 lines settled against a source: 20 removed, 15 reworded, 71 re-credited. tests/unit/sources.test.ts fails without a checked page. Four modern lines stay open in docs/research/quotation-check-2026-12-23.md.
