---
id: arb-8f94b7
status: closed
deps: []
links: []
created: 2026-12-25T01:10:07Z
type: task
priority: 2
tags: [ui]
risk: local
mode: standard
owns: []
plan: 6c01f757859e776edc4ae2c787a7246df64656373ab63b6cee3f5376e94421ec
machine: imac
agent: claude
started-at: 2026-12-25T01:11:20Z
activity-at: 2026-12-25T02:18:59Z
closed-at: 2026-12-25T02:19:04Z
---
# The Wood, the Sky and the Year become decks you handle: choose a card, touch a light, stop the year

## Acceptance Criteria

On a phone, the Wood opens on a fan of backs and a chosen card turns over to fill the screen, the Sky opens on tonight's lights and a touched one opens a round card, and the Year opens on this week's print with a companion found by stopping the year. Every card has a strong public-domain picture, texts open only on Read, saved lines still show, and the old dome, ring, and drawn forest are gone.

## Verify

~~~sh
npm run ci
~~~

## Verification

2026-12-25T02:18:59Z by independent decks reviewer (fresh agent), 1 checks, exit 0

Tree 69858829c632c34d2316d3625ad242e8bf09d3a4
Snapshot e0b91b3016051de1a0df20aace32c1855aac8dbf11e59be6ef17b10c9e24c265

Receipt e77580ae0d883d628965ef2a68bdbb44d620417c08c638c83eece8d582a02ec9

## Result

2026-12-25T02:19:04Z All three decks rebuilt from the approved proposal with new art. npm run ci passed: 315 unit, 10 integration, 113 browser tests at each base path, decks in Chromium and WebKit. ui-check found nothing on four pages. An independent reviewer sent the first version back with ten faults and passed the second.
