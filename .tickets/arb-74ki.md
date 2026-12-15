---
id: arb-74ki
status: closed
deps: []
links: []
created: 2026-12-15T20:15:11Z
type: chore
priority: 2
assignee: Adam Gross
external-ref: A01
tags: [hosting]
---
# Package Arbora as a private servr candidate

Build and verify a root-path container on the servr contract while retaining the GitHub Pages release path.

## Acceptance Criteria

The Compose build and HTTP health check pass. A loopback smoke test confirms routes, hashed assets, and private-origin metadata. Release steps are recorded.


## Notes

**2026-12-15T20:21:48Z**

Verified the full site CI at both base paths, the classic Docker image build, and the Compose HTTP health and loopback smoke. The private deployment is tracked separately in servr A02.
