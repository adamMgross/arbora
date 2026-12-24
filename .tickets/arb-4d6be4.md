---
id: arb-4d6be4
status: open
deps: []
links: []
created: 2026-12-24T05:35:48Z
type: craft
priority: 3
tags: [css, redesign]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
---
# Sweep the stylesheets for rules no page uses

The redesign removed most old styles and unused tokens (decision 0020). Class rules in src/styles and src/components/*.css were not checked one by one.

## Acceptance Criteria

Every class selector matches something in the built pages or a scene, and the pages look the same.

## Verify

~~~sh
npm run ci
~~~
