---
id: 22
title: The decks are handled like cards, and painted by storytellers
date: 2026-12-24
status: accepted
decided_by: human
supersedes: 13
superseded_by: null
verified_at: 2026-12-24
---

## Context

The owner found the decks confusing to use and their art uninspiring, and asked for an audit against real tarot and oracle practice. The audit found that each deck hid its cards behind an instrument. The Wood was a walk toward lights with a mode picker, the Sky a dome that asked for fourteen seconds of waiting, and the Year a needle on a numbered ring. A reader never saw a deck, never chose a card, and never turned one over. The Wood's American landscapes and the Sky's gray engravings rarely held a figure to step into.

The owner approved a playable proposal, and with it three changes: the Wood may leave America, old manuscripts suit the Sky, and a card without a great picture leaves its deck.

## Decision

```
Wood   fan of thirteen backs -> slide, let go -> it rises -> touch to turn -> picture
                                    ^                                           |
                                    +------- draw another, up to three ---------+

Sky    tonight's real stars -> touch a light   -> its card, round
                            -> touch the dark  -> a card from beyond the stars

Year   this week's print -> turn it over   -> passage, old name, your lines
                         -> its companion  -> the year runs, touch to stop -> the pair
```

- **One gesture opens each deck,** and one line of text says what it is. There is no door, waiting, mode, or number.
- **The picture fills the screen,** cropped around the part worth seeing. Each picture record carries a `focus` for this. Read shows the whole picture above the words, so the whole-picture rule of 0014 still holds there.
- **The Wood grows by one card at a time.** After the first card the next comes from the circles not yet drawn, so three cards are always an Elder, a Spirit, and a Passage. `wood.html#table` deals from the Passages and saves nothing.
- **In the Sky the reader touches a real light.** This returns to the choice that 0012 took away, at the owner's request. By day the deck shows the coming night. The Sun waits as a glow on the horizon.
- **The Year uses the same masters and records as Today.** The separate set of deck masters is gone.
- **The art.** The Wood is mostly Bauer, Kittelsen, Rackham, Vasnetsov, Gallen-Kallela, and Simberg. The Sky is mostly illuminated books: Giovanni di Paolo's Paradiso, the Leiden Aratea, Hildegard, and the Augsburg Book of Miracles. Its hills are Wang Ximeng's silk scroll of 1113, one unbroken landscape under the whole sky. The Year keeps Hokusai and Hiroshige with three prints changed. The Wood went from 52 cards to 36 and the Sky from 62 to 40.
- **The backs and the scenery are pictures too,** recorded in `src/content/decks/tables.yml`. The drawn forest, dome, ring, and backs are deleted.

The remaining cards keep their stories, passages, and questions word for word.

## Consequences

Lines already saved still show. A Wood line keeps the names of cards that have left the deck. A Sky line kept under a card that has left can no longer be reached from the deck, and it stays in the browser's storage.

The Year's review of a past season and its copy button are gone with the notebook. A line shows when its week comes round.

A constellation can be touched only while it is above the horizon, and a test holds at least six cards on every night of the year. The stylesheet fell from 6.4 KB to 5.0 KB gzipped, and the committed pictures from 111 MB to 94 MB.

## Alternatives rejected

- **Keeping the instruments and changing only the art.** The confusion came from them.
- **Al-Sufi's star book for the constellations.** The scans carry labels, or a license that asks for attribution, which 0014 does not allow.
