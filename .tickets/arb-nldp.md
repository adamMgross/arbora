---
id: arb-nldp
status: closed
deps: []
links: []
created: 2026-10-19T00:07:49Z
type: bug
priority: 2
assignee: Adam Gross
tags: [canon]
machine: adams-imac
agent: claude
started-at: 2026-12-24T05:37:17Z
activity-at: 2026-12-24T05:37:17Z
closed-at: 2026-12-24T05:37:17Z
---
# Canon previous and next links form two disconnected chains

Philosophy -> Poetry -> Prayers -> Ancestral -> Science -> Companions -> Upanishads, and separately Stoics -> Fragments -> Daoism -> Buddhism -> Jewish Wisdom -> Mystics. The two never connect and Mystics does not lead to Upanishads. The chains are explicit prev and next fields in src/content/canon.

## Acceptance Criteria

One total order is derived from the canon entries, a test walks it from first to last without a gap, and the parity run shows only the pager links changed.


## Note 2026-12-24T05:36:28Z

Settled by the redesign: One order in src/lib/canon.ts, a test walks it end to end (99a7323).

## Result

2026-12-24T05:37:17Z One order in src/lib/canon.ts, walked end to end by a test (99a7323)
