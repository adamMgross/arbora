---
id: 19
title: Printed sheets are PDFs built with the site
date: 2026-12-23
status: accepted
decided_by: human
supersedes: null
superseded_by: null
verified_at: 2026-12-23
---

## Context

The feasts are the part of Arbora that happens with other people, and a phone at the table gets in the way. The review proposed one sheet of paper per feast. Printing a web page from a phone cannot place panels for folding.

## Decision

`src/content/sheets.yml` names a sheet's portion, its table blessing, a question, and a closing. `src/pages/[sheet].pdf.ts` builds the PDF with `pdf-lib` and fonts from npm. It is one side of US Letter, folded twice into four panels, with the top two printed upside down so they read upright once folded.

```
+-----------------+-----------------+
| inside right    | inside left     |   both upside down
+-----------------+-----------------+
| back            | front           |
+-----------------+-----------------+
```

The spring equinox is the first, linked from Rituals.

## Consequences

Text that would run over a fold stops the build. The same content gives the same bytes, so the offline cache name does not change without cause. The service worker does not store PDFs ahead of time. A4 paper needs the printer's "fit to page".

## Alternatives rejected

- Rendering the PDF in a headless browser. The release image has no browser.
- A print stylesheet. Phones choose their own margins and scale, which moves the folds.
