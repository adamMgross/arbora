---
id: arb-uzsg
status: closed
deps: []
links: []
created: 2026-10-19T00:07:49Z
type: bug
priority: 3
assignee: Adam Gross
tags: [today]
machine: adams-imac
agent: claude
started-at: 2026-12-24T04:37:21Z
activity-at: 2026-12-24T04:37:21Z
closed-at: 2026-12-24T04:45:45Z
---
# Shuffling the reading on Today deletes its copy button

setReading assigns textContent on the blockquote, which removes the button copy.ts appended. The e2e spec asserts the button exists after load only.

## Acceptance Criteria

An e2e spec asserts the copy button is present after a shuffle.


## Result

2026-12-24T04:45:45Z Today has no shuffle button any more, so the repeat cannot happen.
