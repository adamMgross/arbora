---
id: 16
title: Every response carries a strict Content-Security-Policy
date: 2026-12-23
status: accepted
decided_by: agent
supersedes: null
superseded_by: null
verified_at: 2026-12-23
---

## Context

The site is public and sent no security headers. The owner approved hardening every hosted site. The built pages load only external module scripts, but the decks write markup at runtime with inline `style` attributes that carry each picture's aspect ratio, two stylesheets embed an SVG texture as a `data:` image, and the fonts come from Google.

## Decision

`deploy/nginx.conf` sends the headers at server level with `always`, so errors carry them too. The policy starts from `default-src 'none'` and allows `'self'` where the site needs it. Each other source has one reason:

| Source | Directive | Reason |
|---|---|---|
| `fonts.googleapis.com` | `style-src` | the font stylesheets |
| `fonts.gstatic.com` | `font-src` | the font files |
| both font hosts | `connect-src` | the service worker refetches fonts, and its fetches fall under `connect-src` |
| `'unsafe-inline'` | `style-src-attr` | inline `style` attributes, on pages and written by the decks |
| `data:` | `img-src` | the paper texture in the stylesheet |

`Referrer-Policy` is `no-referrer`, since nothing on the site reads a referrer. `X-Frame-Options: DENY` repeats `frame-ancestors 'none'` for old browsers.

```mermaid
flowchart LR
    conf[deploy/nginx.conf] --> nginx[Nginx image]
    conf --> serve[tests/e2e/serve.mjs]
    conf --> hash[service worker cache name]
    serve --> specs[Browser tests fail on a violation]
```

The service worker answers from its cache, and a cached page keeps the headers it arrived with. The cache name therefore also hashes `deploy/nginx.conf`, so a header change reaches returning visitors.

## Consequences

An inline script, an inline handler, or a new outside origin fails the browser tests. Browsers without `style-src-attr`, such as Safari before 15.4, fall back to `style-src` and drop the inline styles. Self-hosting the fonts (`arb-7r1s`) would remove both Google hosts from the policy.

## Alternatives rejected

- `'unsafe-inline'` in `style-src`: it would also allow injected `<style>` elements, which the site never uses.
- A test against the Nginx image in CI: it needs Docker for every run. The browser tests read the same file, and `deploy/verify-container.mjs` checks the real image.
