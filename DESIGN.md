# Arbora Design Language

You arrive inside a painting. Scrolling draws it back until the whole picture shows. Then the words begin, on a color taken from it. Every page works this way, so the site feels like walking through one gallery, room by room.

The design target is a phone held in one hand.

## The opening

- The painting fills the screen, cropped, with the page's name at its foot. `focus` in its record says which part to stand in.
- Scrolling draws it back until all of it shows. The foot of the picture meets the text at every scroll position.
- With reduced motion, without JavaScript, and on wide screens, the picture is whole from the start.
- The credit follows the text, with a link to the source.
- A soft halo of the ground color sits behind titles, so they read over light pictures.

## Paintings

- Each page has its own, and no picture hangs twice. The Year's prints belong to the Year, Today, and Home.
- Take it from the tradition the page speaks for where one can be found: a Persian miniature for the Sufi story, a manuscript page for Yggdrasil, a mandala for Indra's net.
- Public domain or CC0, checked at the source, with title, artist, and year.
- It should have somewhere to stand: a figure, a path, a tree, a horizon.
- `ground` and `ink` come from the picture. The ink reads at 7 to 1 on the ground, and at 4.5 to 1 when quieted to 78 percent. `tests/unit/paintings.test.ts` holds this.

## Doors

A door is a link to another page: its painting, its name, and one line. A long page is an introduction and its doors. A chapter ends with a door to the next. A door takes the colors of the page it leads to.

## Words

- **Cormorant Garamond** for titles and quoted passages. **EB Garamond** for everything else.
- A quotation stands large on the page with its source beneath and a Copy button. An invocation is the same, in italics.
- One column, plain color behind it, no boxes, no cards, no rules except in lists of links.

## Color

A page has two colors, `--ground` and `--ink`, set on the body from its painting. Quiet text and lines are the ink at lower strength. There is no dark scheme, because the color belongs to the picture (`docs/decisions/0020`). `src/styles/tokens.css` holds the few shared values.

## Motion

- The picture follows the thumb. Nothing moves by itself outside the decks.
- Pages cross-fade where the browser can.
- `prefers-reduced-motion` turns all of it off.

## Controls

- One round menu button, top right, in the page's own colors. It opens a full screen of names.
- Every control is at least 44 px. Nothing scrolls sideways, down to a 320 px screen.

## The three decks

A deck fills the screen from the first pixel. The first thing on it is the thing to touch, with one line saying so: a fan of backs, a night of lights, this week's print (`docs/decisions/0022`).

- **The Wood** is candlelight: near black, warm cream, and the gray trunks of John Bauer's forest. **The Sky** is manuscript blue and gold, and its cards are round. **The Year** is paper and ink. The palettes are in `src/components/Deck.css`.
- **The hand does the work.** The reader chooses, turns, and stops the cards. Nothing asks for a setting first, and nothing makes the reader wait.
- **The picture, then the name, then the words.** The words open on Read, on a sheet of their own, with the picture whole at the top.
- **At most three buttons,** in the same place on every card. The filled one is Read.
- **No instruments.** No numbers, dials, compass points, or charts.

### Deck pictures

A tarot card works because the reader steps into the figure on it. So a picture has someone in it, or something looking back, and it holds a moment in a story.

- **One company of painters per deck.** The Wood is the northern storytellers of about 1900, with a few older masters. The Sky is mostly illuminated books, over the hills of a silk scroll. The Year is Hokusai and Hiroshige.
- **The first view is cropped** to fill the screen around `focus`. Read shows all of it.
- **No text in the picture.** Titles, captions, and labels are cropped away by `trim`. Artists' signatures and seals stay.
- **Credit.** The sheet ends with the work's title, artist, year, and a link to its source.
- **Every card has one.** A card with no strong picture leaves the deck.
- **The backs are cloth and tile** from the same world as the faces, recorded in `src/content/decks/tables.yml`.

*This is a living document. Like the canon, it is never closed.*
