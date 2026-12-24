---
id: 17
title: Today opens inside the window's painting, with one text and one answer
date: 2026-12-23
status: accepted
decided_by: human
supersedes: null
superseded_by: null
verified_at: 2026-12-23
---

## Context

Today was three boxes of text drawn from pools, with a shuffle button on each. Nobody could say "did you see today's?", because each reader saw a different page. The first principal review proposed a portion, meaning one text and one answer that everyone shares for five days, and a page that starts inside a picture. The owner accepted both, for Today only, and asked for a phone-first design.

Decision 0014 says the whole picture shows. The owner allowed a painting to fill the screen cropped, if it then shows itself whole.

## Decision

- A portion belongs to one of the Year's 72 windows. It names a text, an answer from another tradition, two colors, and the part of the picture to stand in. Thirteen exist: windows 64 to 72, 1 to 3, and 10. Other windows show their picture whole with the day's reading.
- The picture fills a phone screen, then scrolling draws it back until all of it shows. The text follows on a ground color taken from the print. With reduced motion, and on wide screens, the picture is whole from the start.
- `src/lib/hour.ts` is the one clock. It reads the window from the solar terms and the part of the day from the height of the sun, using the reader's stored place or a guess from the time zone.
- The shuffle buttons are gone. Morning brings an invocation and evening a reflection. The afternoon has neither.
- A line written here is an entry in the Year's notebook, so the two pages show the same one.
- A window's picture has a second, larger master in `src/assets/stage/`, fetched by `npm run art:fetch stage`.

```
year.yml terms -> hourOf(date, place) -> window -> portion -> stage picture, text, answer
                          |                  \-> none -> card picture, reading of the day
                          \-> part of day -> invocation, reflection, or nothing
```

## Consequences

Fifty-nine windows still need a pair. `portionProblem` stops the build when a tradition answers itself or a passage has no checked source. The large pictures stay under the 600 KB limit, and the service worker caches one only after it is seen.

The seasons on Today now follow the solar terms, so its spring starts on February 4, as the Year's does.

## Alternatives rejected

- Relighting a painting by the hour. It looked like a photo filter.
- Splitting a painting into layers for depth. It cut a painted figure in two.
- The painting on every page. It waits until Today has been lived with.
- A lamp for the dead. It needs the site to hold names, and an owned domain.
