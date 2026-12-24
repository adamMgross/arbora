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

- **Cormorant Garamond** for titles and quoted passages. **EB Garamond** for everything else. The Wood adds IM Fell English, and the Sky and the Year add Cormorant SC.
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

Each deck is a world of its own and fills the screen from the first pixel, with its name and the menu button over it. They carry their own palettes in `src/components/Deck.css`: the Wood is gold line on night green, the Sky is a celestial atlas in lapis and gold, and the Year is ink and one red on washi.

### Deck pictures

A drawn card shows its picture and its name and nothing else (`docs/decisions/0012`), so the picture carries the card. The pictures are public-domain art, not drawings (`docs/decisions/0014`). A tarot card works because the reader steps into the figure on it, so a picture has a person in it wherever the card allows, small against trees, sky, or weather.

- **One source per deck,** so a deck reads as one look. The Wood is American landscape painting of the 1800s. The Sky is Doré's engravings, with Flammarion, Verne, and one NASA painting. The Year is Hokusai and Hiroshige.
- **The whole picture.** Each card takes its picture's shape, on a mat with the name beneath. Nothing is cropped except text and the scan's margins.
- **No text in the picture.** Titles, captions, poems, and labels are cropped away by the picture's `trim`. Artists' signatures and seals stay.
- **Credit.** The book ends with the work's title, artist, year, and a link to its source.
- **Every card has one.** A card with no fitting picture leaves the deck.
- **The mat is the deck's.** The Wood's is forest ink with the name in IM Fell small caps. The Sky's is lapis with the name in cream. The Year's is washi, with the window's number on a red seal before its name, and its book credits both the world's print and the drawn one.
- **The backs stay drawn.** The hub's card backs, the Wood's forest, the Sky's dome, and the Year's ring are SVG from each deck's `art.ts`.

*This is a living document. Like the canon, it is never closed.*
