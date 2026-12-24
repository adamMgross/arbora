---
id: arb-ec9b49
status: open
deps: []
links: []
created: 2026-12-24T23:38:05Z
type: bug
priority: 2
tags: [pwa, ui]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
---
# Open the saved page when the signal is too weak, and hide a picture that cannot load

Pages wait on the network with no time limit before the saved copy steps in (decision 0021). Offline, a page whose picture was never saved shows a broken-image icon with its alt text running behind the menu button. Found in review on 2026-12-24.

## Acceptance Criteria

On a stalled connection a saved page opens within a few seconds, and an opening with no picture shows its plain ground color.

## Verify

~~~sh
npm run ci
~~~
