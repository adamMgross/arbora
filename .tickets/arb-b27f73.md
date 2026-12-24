---
id: arb-b27f73
status: open
deps: [arb-41e679]
links: []
created: 2026-12-24T05:11:07Z
type: feature
priority: 1
tags: [redesign]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
---
# The home page is a front door on the current window's painting

## Acceptance Criteria

Home opens on the window's painting, leads into Today, and offers each part of the site as a painted door.

## Verify

~~~sh
npm run ci
~~~

## Note 2026-12-24T05:35:48Z

Built and pushed 2026-12-23. npm run ci passed on the final code, and the painting tests passed at phone size. Only the formal work verify and close remain.
