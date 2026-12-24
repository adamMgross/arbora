---
id: 20
title: A painting opens every page, and long pages open one chapter at a time
date: 2026-12-23
status: accepted
decided_by: human
supersedes: null
superseded_by: null
verified_at: 2026-12-23
---

## Context

Today was rebuilt first (decision 0017), and "the painting on every page" waited there until Today had been lived with. The owner liked Today, saw that every other page still looked like the old site, and approved carrying the look through the whole site, each picture opening a page or a section with plain color behind the text.

The four long pages (Principles, Practices, Rituals, Cosmology) held everything in one scroll. A phone reader met a wall of text.

## Decision

```
page  -> its painting fills the screen -> draws back whole -> words on its ground color -> doors
door  -> a chapter page, which opens the same way -> a door to the next chapter
```

- Every page but the three decks has a record in `src/content/paintings.yml` or, for Home and Today, the current window's picture. The record holds the credit, the license, and the ground and ink colors taken from the painting. A page without one stops the build.
- Each principle, season, rite, and story is a file in `src/content/chapters/` and a page of its own. The long page keeps its introduction and lists its chapters as doors, each showing its painting. Every old address and in-page link still lands, on the door.
- The canon has one reading order, in `src/lib/canon.ts`. The index and the "next" doors both follow it.
- Colors belong to the painting, so the site has no separate dark scheme.
- All 72 windows open full screen on Today, with or without a pair.
- Home is the current window's painting, a link into Today, a short introduction, and doors. The value cards, tradition tags, and the "What Is a Religion?" grid are gone. Seven of its eight questions became the lines on Home.
- The Tree is a list of links. The drawn diagram's labels were about 6 px tall on a phone.
- A deck fills the screen from the first pixel, with its name and the menu button over it. Its explanation follows below.

## Consequences

The words did not change. Every line of text on the old build was looked for in the new one, and only the parts cut from Home and one label on the Canon are gone.

The site grows from 25 pages to 58. The stylesheet fell from 12.2 KB to under 7 KB gzipped, because one opening and one prose style serve every page.

`verify:dist` now also fails when a link points at a place inside a page that is not there.

## Alternatives rejected

- Folding sections inside the long pages. A closed fold shows no picture, and the back button does nothing.
- A painting behind the text. It tires the eye.
- A dark scheme over the paintings' colors. Each ground was chosen to meet its picture without a seam.
- One look for the decks and the pages. The owner wants the three decks to stay their own worlds.
