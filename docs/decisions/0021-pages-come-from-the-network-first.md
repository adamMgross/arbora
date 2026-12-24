---
id: 21
title: Pages come from the network first, and from the saved copy only offline
date: 2026-12-24
status: accepted
decided_by: agent
supersedes: null
superseded_by: null
verified_at: 2026-12-24
---

## Context

The service worker answered every request from its cache first (decision 0006). After each release a returning reader saw the old site once more. The owner opened the redesign and saw the old Home with a broken menu.

## Decision

```
page          -> network -> on failure, the saved copy
hashed files  -> saved copy -> network
```

A page request goes to the server with `no-cache`. The saved copy answers only when that fails. Styles, scripts, and pictures carry a hash of their content in their names, so the saved copy is always the right one. Installing the worker skips the browser's own cache.

## Consequences

A release shows on the next visit. Reading offline still works. A page now waits on a weak signal, with no time limit before the saved copy steps in (`arb-ec9b49`).

## Alternatives rejected

- Showing the saved page and refreshing it when a new one arrives. The page would change under the reader.
- Removing the worker. The site would stop working offline.
