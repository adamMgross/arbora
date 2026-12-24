---
id: arb-3b59ab
status: open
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
---
# Every quotation credited to an ancient voice has a checked source

Review: docs/arch-review/2026-12-23.md. Foundation 1. Lines credited to Marcus Aurelius, the Buddha, Aristotle, Rumi and Hafiz were never said by them. Owner approved 2026-12-23: remove lines with no ancient source and credit the Hafiz poems to Daniel Ladinsky.

## Acceptance Criteria

Every passage from an ancient tradition records the page it was checked against, and the build fails without it

## Verify

~~~sh
npm run ci
~~~
