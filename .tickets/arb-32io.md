---
id: arb-32io
status: closed
deps: []
links: []
created: 2026-10-19T00:07:49Z
type: owner
priority: 2
assignee: Adam Gross
tags: [hosting]
---
# Decide the public address: adammgross.github.io/arbora or arbora.site

The old sitemap and og:image pointed at arbora.site, which has no CNAME. The build now defaults to the github.io project path. A custom domain needs DNS, a CNAME file in public/, and SITE and BASE_PATH changed in the workflow.

## Acceptance Criteria

SITE and BASE_PATH in deploy.yml and package.json build:prod match the chosen address, and npm run ci passes.

## Notes

**2026-12-15T22:56:16Z**

The owner chose https://arbora.tailcf72eb.ts.net/ in servr A03. The iMac deploy supplies the build origin and serves from `/`. The iMac address passed public checks, then the previous Pages address returned HTTP 404 after retirement. The old subpath build remains a CI fixture.

