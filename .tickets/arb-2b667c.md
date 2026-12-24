---
id: arb-2b667c
status: open
deps: []
links: []
created: 2026-12-24T05:36:28Z
type: chore
priority: 2
tags: [deps]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
---
# Clear the npm audit advisories in the build tools

On 2026-12-23 npm audit reported 8 advisories, one critical, in Vite. They are in build tools and do not ship to the site.

## Acceptance Criteria

npm audit reports no critical or high advisory, or each one left has a reason written here.

## Verify

~~~sh
npm run ci
~~~
