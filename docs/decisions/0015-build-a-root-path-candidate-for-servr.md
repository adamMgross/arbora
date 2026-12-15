---
id: 15
title: Build a root-path candidate for servr
date: 2026-12-15
status: accepted
decided_by: agent
supersedes: null
superseded_by: null
verified_at: 2026-12-15
---

## Context

The owner wants to evaluate Arbora on the private tailnet while it continues to publish to GitHub Pages. Pages serves the project at `/arbora/`. The candidate has its own origin and serves from `/`. Existing `.html` URLs are part of the site contract (0002).

## Decision

Build a static artifact for each target from the same Astro source. The candidate uses a multi-stage build with Node 22 and Nginx. Compose passes the servr origin at build time so Astro emits the matching sitemap, robots file, and Open Graph image URL. Nginx serves files at their built paths and resolves slashless page requests to their `.html` files.

```mermaid
flowchart LR
    astro[Astro source] --> pages[Pages build at /arbora/]
    astro --> candidate[Candidate build at /]
    origin[SERVR_ORIGIN] --> candidate
    candidate --> nginx[Nginx on port 8080]
```

## Consequences

An origin change requires rebuilding the candidate. The runtime contains the built site and Nginx. Servr controls network exposure. The Compose health check requests the built homepage.

Reusing the Pages artifact would couple private navigation and metadata to `/arbora/` and the public origin. Running Astro at request time would add a Node runtime to serve files already produced at build time.
