---
id: arb-cc1c4f
status: in_progress
deps: []
links: []
created: 2026-12-24T21:24:49Z
type: bug
priority: 1
tags: [pwa]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
machine: imac
agent: claude
started-at: 2026-12-24T21:24:50Z
activity-at: 2026-12-24T21:24:50Z
---
# Show the newest page after a release, never the saved copy

## Acceptance Criteria

With a stale page in the saved copy, an online visit shows the server's page, and an offline visit still works.

## Verify

~~~sh
npm run ci
~~~
