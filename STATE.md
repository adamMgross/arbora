# State

Read Current State first. The Log is append-only, newest last, and is corrected forward with a new entry, never edited. When Current State grows past two screens, rewrite it holistically.

## Current State

**Phase:** The site is live, and every page but the three decks opens inside its own painting, which draws back to show itself whole (decision 0020). The four long pages are introductions with doors to 33 chapter pages, the canon has one reading order, and Home leads into Today. Today opens inside the painting for the current five-day window, with one text and an answer from another tradition (decision 0017). Thirteen of the 72 windows have a pair: 64 to 72, 1 to 3, and 10. The others open on their print with the day's reading. Every quotation in the canon's traditions names the source it was checked against (decision 0018). The spring equinox has a printable folded sheet (decision 0019). The three reflection decks are handled like cards (decision 0022). In the Wood the reader picks a back from a fan and turns it over, up to three. In the Sky they touch one of tonight's real stars, or the dark. In the Year this week's print is dealt, and they stop the year on its companion. The Wood has 36 cards by the northern storytellers, the Sky 40 from illuminated books, and the Year 72 Hokusai and Hiroshige prints, shared with Today. Each deck's YAML is the record of its pictures.

**Deployed vs main:** The iMac serves https://arbora.tailcf72eb.ts.net/ through Tailscale Funnel. Use `servr ship arbora` for authorized releases from `main`. GitHub runs CI on pushes to `main` and pull requests targeting it. [Release workflow](deploy/README.md)

**What works, verified 2026-12-24:** `npm run ci` checks format and types, runs 315 unit tests and 10 content-integrity tests, verifies the 58-page builds under `/` and `/arbora/`, and runs the browser tests in Chromium and WebKit at each base path, all under the Content-Security-Policy in `deploy/nginx.conf` (decision 0016). The live service serves the root and nested routes and hashed assets over public HTTPS.

**Sizes, measured from `dist/`:** main script 7.9 KB gzipped (ceiling 10 KB), stylesheet 4,954 bytes gzipped (ceiling 12 KB), scene chunks 2.7 KB (Wood), 6.7 KB (Sky), and 1.8 KB (Year) gzipped, loaded only on their pages. The masters are 94 MB in the repository (decks 28, windows 37, paintings 29), and `dist/` is 81 MB. The largest WebP is 588 KB against the 600 KB budget `verify:dist` enforces. A page loads its own painting, and doors load theirs as they come near.

**Blockers:** none. Orphaned pre-rewrite commits on GitHub still hold personal details until the move to a fresh repository (`arb-54cu`, decision 0007). The workflow's action majors target the deprecated Node 20 (`arb-nlmj`).

**Direction:** Three of the four bets in the first principal review have shipped a first version. The owner declined the fourth, a memorial lamp, and will not buy a domain soon, so nothing that needs one is planned. [Roadmap](docs/arch-review/roadmap.md)

**Open questions:** The owner has not yet seen the 53 paintings or the new Home, which lost its value cards, tradition tags, and the "What Is a Religion?" grid. The owner has not yet read the thirteen pairs or the restored quotations. S. Ansky's section needs a real line from *The Dybbuk*. Two deck items need people rather than code: the owner's read for tone (`arb-y8k3`) and a reading of the Native-sourced cards by Native readers, with a packet on the ticket (`arb-kbpk`).

**Untested assumptions:**

| Assumption | Confidence |
|---|---|
| The CI workflow runs on GitHub after the Pages cutover | medium, the YAML declares push and pull request events and the full test command passed locally (`arb-nlmj`) |
| Firefox renders the site as Chromium does | low, not run (`arb-589u`) |
| A real iPhone behaves like the WebKit build at an iPhone viewport, including `svh` units, sliding along the fan, and sheets that open over a deck | medium, not tried on a device |
| Older Safari still gets a nav blur, since the minifier keeps only the unprefixed `backdrop-filter` | medium, depends on the build's browser targets |
| Safari and Firefox accept the Content-Security-Policy as Chromium does, and Safari before 15.4 loses only inline styles | medium, read from the directive support tables, not run (`arb-589u`) |
| The web app manifest and its icons load under the policy | medium, `manifest-src` and `img-src` allow them, but headless Chromium never fetches a manifest |
| A phone that still holds the worker from before 2026-12-24 shows its saved page once more, then stays current | medium, read from `src/pwa/sw.template.js`, seen on the owner's phone |
| The picture draws back smoothly while a thumb scrolls on a real iPhone | medium, checked frame by frame in Chromium at an iPhone viewport, not on a device |
| The equinox sheet prints and folds true on a home printer | medium, seen as an image, not printed |
| The credits of lines from books still in copyright | medium, checked against excerpts and secondary pages (`docs/research/quotation-check-2026-12-23.md`) |
| No two cards show two impressions of one design | medium, checked by eye on 2026-10-20, while the test compares only source files |
| Commons keeps serving the recorded sources, which matters only when `npm run art:fetch` reruns | medium, masters are committed so builds never fetch |
| Parity screenshots are stable across machines | medium, shown on this machine with recorded fonts only, and the deck pages differ even against themselves (`arb-0yit`) |
| The sky model stays within a degree for the current decades | medium, checked against four recorded events in 2000, 2020, and 2026 (`tests/unit/sky-math.test.ts`), not against a full ephemeris |
| The fixed solar-term dates in `year.yml` are within a day of the true terms every year | medium, true for 2026 by inspection, not computed |
| The 72 California window names are right for their dates | medium, checked against phenology sources on 2026-10-18, 15 moved or renamed (`arb-skse`) |
| The quoted translations match their named editions word for word | high, 87 checked against the editions on 2026-10-18, 15 corrected, one Legge capitalization unconfirmed (`arb-hlt9`) |

## Log

### 2026-04-12

**Done:** First version: 21 hand-written pages, one stylesheet, `CHARTER.md`, `DESIGN.md`. Seeded from git history, which has five commits this day.

### 2026-04-14 to 2026-04-15

**Done:** Added the Today page, reoriented the canon toward ancient traditions, generalized personal references, split the canon into a library index with sub-pages, improved tree legibility, switched `--font-ui` from Source Sans to EB Garamond.

### 2026-04-17

**Done:** Expanded Today's pools, added shuffle buttons, split classical philosophy into six sub-pages, added the PWA, new sections, and more content.

### 2026-04-19

**Done:** Added prayers and the Upanishads page, then a site-wide pass for dark mode, SEO, accessibility, and content.

### 2026-04-22

**Done:** Fixed the mobile nav overlay, added saved readings and canon links to Today. Last commit before the restructure, tagged `baseline/pre-astro`.

### 2026-10-18

**Done:** Restructured the site onto Astro in 13 commits, each gated by `npm run parity` against the baseline tag.

1. Parity harness and tooling, with decisions 0001 to 0003.
2. Every page onto one layout with shared nav and footer.
3. Layouts, structural components, decor SVGs, and the tree diagram extracted.
4. 239 quotations, 15 invocations, 13 canon pages, 4 prose pages, 8 principles, and Today's pools moved into validated collections.
5. End-to-end specs written against the original site first, then the behavior ported to typed modules with unit tests.
6. The stylesheet moved through the Astro pipeline, dead rules removed, and the file split by owner.
7. Sitemap, robots, and service worker generated at build time, the Pages workflow added, and the base path verified.

Then onboarded to the portfolio layout in one more commit: VISION, ARCHITECTURE, STATE, decisions 0004 to 0006, 23 tickets, the README, DESIGN.md, and CLAUDE.md.

**Decisions:** Astro over Eleventy and over staying build-free (0001). URLs preserved (0002). Refactor and behavior commits kept separate (0003). Content in collections, attributions raw (0004). Cascade layers tried and rejected because layer order beats specificity and changed print, reduced-motion, and `.saved-heading` rendering, so CSS stays plain and globally ordered (0005). Service worker generated and scoped to `arbora-` caches (0006). The plan's MDX conversion kept headings as JSX because markdown headings would have added ids and failed id parity. `Passage` and `Invocation` were built with the content model in P3 rather than P2, because inline-prop components would have been rewritten immediately. The planned `lib/theme.ts` and `lib/motion.ts` were not built, since nothing would use them, and the convention is written in `ARCHITECTURE.md` instead. The planned semantic-token pass was deferred to `arb-748i` because it changes dark-mode rendering.

**Findings:** The minifier dropped the unprefixed `backdrop-filter`, removing the nav blur in Chromium. Screenshots at scroll zero could not show it, the computed-style comparison did, and an e2e spec now pins it. Of Today's 90 readings, 5 appear verbatim on a different canon page than they link to and about 40 on none (`arb-ceno`). `dayOfYear` is off by one for the first hour of each day under daylight saving time (`arb-65hn`). The print block's heading and link rules lose to screen rules (`arb-witj`). With reduced motion on, `tree.html` still runs its infinite sway, observed in Chromium (`arb-yq84`).

**Left unfinished:** Nothing is pushed. The README, DESIGN.md, and CLAUDE.md were updated in the onboarding commit. The known defects above are ticketed, not fixed, by design.

### 2026-10-18 (repository made public)

**Done:** the owner made the repository public, closing `arb-5mng`. Verified with `gh repo view`. `origin/main` is still at `1920c5a`, so the public remote holds the original site, including `CHARTER.md` at the root.

**Left unfinished:** Pages is not enabled and nothing is pushed.

### 2026-10-18 (CHARTER.md purged from history)

**Done:** at the owner's request, removed `CHARTER.md` from every commit with `git filter-branch`, kept a copy on the owner's machine, and gitignored it (decision 0007). A bundle of the pre-rewrite history is outside the repository on this machine only. All commit hashes changed, including the `baseline/pre-astro` tag, so hashes quoted in earlier entries no longer resolve. The rewritten `main` was force-pushed with `[skip ci]` so the site did not deploy.

**Findings:** older site copy in history, and two lines in the current content (`src/content/canon/ancestral.mdx` and `src/content/today.yml`), name the family's towns of origin, and one old version of `rituals.html` names the owner's neighborhood. Whether to reword them is the owner's call.

**Left unfinished:** the Deploy workflow has not run. `arb-hk2f` stays open until the first deploy is green. `arb-eq17` tracks a public content guide.

### 2026-10-18 (the three reflection decks)

**Done:** built the owner's approved proposal for the three oracle decks into the site in one feature commit: the Wood (`wood.html`), the Sky (`sky.html`), the Year (`year.html`), and a hub (`oracles.html`) in the nav. Each deck is a page in the pages collection carrying a `<Deck>` component, which renders an `<arbora-scene>` element with the deck's content as JSON. `src/scripts/scenes.ts` defines the element and imports the scene module from `src/scenes/<deck>/` when it nears the viewport, so the three chunks load only on their pages. Content lives in `src/content/decks/` as three validated collections: 11 Wood cards, 19 Sky plates, and the Year's 24 terms, 72 windows, 72 old Japanese names, and 4 California seasons. Pure logic sits in `src/lib/`: an approximate sky model checked against the 2020 great conjunction, the 2020 Mars opposition, the 2026 equinox, and a reference new moon, the 72-window calendar, one journal shape for all three decks, and the walk's rules. The scenes take a clock, a random source, and a storage from the caller. 40 unit tests, 2 integration cases, and 14 end-to-end tests cover them. Decisions 0008 and 0009 record the shape and the real-sky choice. `arb-7r81` (the graphics layer) is closed.

**Decisions:** one feature commit rather than one per deck, because the hub, the shared component, the content config, and the end-to-end spec span all three and would have needed staged variants to build at each step. Colors are `var()` tokens inside the SVG strings, defined per deck in `Deck.css`, so no color reader exists and a color-scheme change needs no script. The Sky shows the Sun alone by day even when the Moon is up, as the proposal said. Deck passages are lists, each entry inline or a `ref` to a canon passage, so a quotation already in the canon has one home (the Net plate quotes the canon's Indra's net). The Year offers a plain-text copy of its notebook because a notebook on one device is fragile over years.

**Findings:** `Deck.css` display rules cancelled the `hidden` attribute on the deck's toggled elements, which the first headless run showed as a door that never closed, so the file ends with a doubled-class `[hidden]` rule. Playwright's installed clock fakes `requestAnimationFrame` and timers but not IntersectionObserver delivery, so the Sky tests scroll the dome into view and wait for the `adapting` class before advancing the clock. The stylesheet grew past the proposed, unconfirmed 10 KB gzipped ceiling to 11.6 KB.

**Left unfinished:** nothing is pushed. The remaining 41 Wood cards (`arb-3enk`) and the fixed-star plates (`arb-smpw`) are content tasks. The window names (`arb-skse`) and the quoted editions (`arb-hlt9`) need checking. The owner decides location, illustration, the Rituals table switch, tone, and Native-reader review (`arb-ccw6`, `arb-4ajl`, `arb-r5bw`, `arb-y8k3`, `arb-kbpk`).

### 2026-10-18 (the decks finished)

**Done:** at the owner's request finished every open deck item. The Wood has all 52 cards: 8 new Elders (white pine, sugar maple, paper birch, redwood, oak, Bodhi tree, ceiba, Honi's carob), 10 new Spirits, and 23 new Passages, each with a story, a sourced passage, and a code-drawn plate in `src/scenes/wood/art-*.ts`. The Sky has 31 plates with twelve fixed-star figures that rise on the dome from real star positions, and the two meteor showers appear only in season. The Sky reads the sky over the reader when asked, California otherwise (`docs/decisions/0010`). The Rituals page links to a table draw. The window names were checked against phenology (15 changed) and all 87 passages against their editions (15 corrected). Tickets `arb-ccw6`, `arb-4ajl`, `arb-r5bw`, `arb-3enk`, `arb-smpw`, `arb-skse`, and `arb-hlt9` are closed.

**Decisions:** the code-drawn gold line ships as the first edition of the Wood's plates, replaceable plate by plate because art is keyed by name. The table draw stays at the Wood's door and is linked from Rituals with `wood.html#table`. The owner accepted the 11.6 KB gzipped stylesheet. The drawing and research were split across five parallel agents, each scoped to separate files, then reviewed by rendering every plate.

**Findings:** the Sky's reach for a look shrank from 80 to 64 dome units so that, with sixteen figures up, the dark between them still answers with a mystery. The canon's Marcus Aurelius passage cites V.24 for what Long numbers XII.32 (`arb-w81y`).

**Left unfinished:** nothing is pushed. The owner's tone read (`arb-y8k3`) and the Native-reader review (`arb-kbpk`) are for people, not code.

### 2026-10-18 (the decks on a phone)

**Done:** the owner said the oracle pages will be opened almost only on phones, in Safari and Chrome on iOS. An audit in WebKit and Chromium on five phone profiles found results landing off screen, plates and labels too small to read, a landscape dome taller than the screen, sticky hover colors, and an orphaned card on the hub. All are fixed and recorded in `docs/decisions/0011`: decks run edge to edge, each tap brings its result into view, the Wood spreads its plates into a sideways row to look at, the Sky's plate and dome labels are larger, the Year's buttons sit between the ring and the pair, and the hub stacks one deck to a row. A `phone` Playwright project now runs the deck spec and a new `tests/e2e/phone.spec.ts` at an iPhone 15 viewport.

**Findings:** long dome labels near the zenith fit on neither side of their star and were placed without checking for overlap. Placement now takes the spot with the least overlap among both sides and a clamped position, which also clears overlaps on desktop. The stylesheet reached exactly 12,000 bytes gzipped and was trimmed to 11,942, so the 12 KB ceiling has almost no room left.

**Left unfinished:** WebKit is not in CI (`arb-589u`), and nothing was tried on a real device. In phone landscape the Wood's walk takes a scroll.

### 2026-10-18 (the site goes live)

**Done:** the owner approved the push and `main` deployed to https://adammgross.github.io/arbora/. The live hub and all three decks load and mount in WebKit at an iPhone viewport with no errors. `arb-hk2f` is closed.

**Findings:** the first run failed one integration test, because Astro colors its errors on GitHub's runner and the test matched plain text. The test now strips terminal color codes from the build output, reproduced locally with `FORCE_COLOR=1`. The run warns that the pinned action majors target Node 20 (`arb-nlmj`).

**Left unfinished:** the address decision (`arb-32io`) and the action version bump (`arb-nlmj`).


### 2026-10-19 (personal details scrubbed from the site and its history)

**Done:** at the owner's request, reworded 21 lines of site copy and `VISION.md` that described the owner's own neighborhood, family places, and daily routine, so each passage speaks to the reader's setting. Then rewrote every commit with `git filter-repo --replace-text` so older versions of the same passages carry the new wording, and force-pushed with the owner's approval. Decision 0007 is rewritten to cover both rewrites and corrects the earlier entry: the repository and its legacy Pages site were public from 2026-04-12, not for a few hours.

**Findings:** a search over every commit finds no `CHARTER.md` and none of the removed details, apart from quotations and Muir's book title. The rewrite left the tip tree byte-identical, and `npm run parity` against the pre-rewrite commit shows differences only on the five reworded pages. GitHub still serves the orphaned pre-rewrite commits by hash.

**Left unfinished:** the owner plans to move to a new repository with no history (`arb-54cu`). All commit hashes changed again, including `baseline/pre-astro`.

### 2026-10-19 (the decks show the picture first and draw without limit)

**Done:** at the owner's direction, after using all three decks, every deck now follows one flow: one line at the threshold, a wordless draw, a card showing only its picture and name, then Read and Again (decision 0012). The daily limit is gone from all three. The Wood draws one card from all fifty-two by default, with three lights and the table as choices at the door. The Sky draws by chance from every plate, and the real sky places it: the halo goes to where its light stands, or to the horizon if it has set, and the book says where. The Year's needle turns as often as asked, and its notebook and season review sit behind a Notebook button. Card faces lost every line but the name (and the Year's number). Each deck page's intro moved below the deck, and the page copy that described one draw a day now describes the new flow. The journal shape is `{ entries }`.

**Findings:** the fixed nav hides when the page scrolls down and comes back when it scrolls up, so Walk again and Look again landed the deck's top under it. A test tap on the second walk hit the nav's home link about one run in three. Revealed deck elements now keep 80 px clear at the top, and `reveal` counts anything under the nav as off screen. The stylesheet went from 11,942 to 11,832 bytes gzipped.

**Left unfinished:** the pictures were drawn to sit beside text and now carry the whole card, and the Year's seventy-two cards share four seasonal landscapes. Deepening them, with a written picture grammar per deck and one test card each for the owner first, is the next step after the Sky's new plates.

### 2026-10-19 (the Sky doubled to sixty-two plates)

**Done:** at the owner's request, so repeated draws stay varied, the Sky went from 31 plates to 62 (decision 0013). Twenty-two fixed-star plates complete the twelve signs and add the Pole Star, the Dragon, the Crown, the Kneeler, the Serpent-Bearer, Berenice's Hair, the Hero, the Winged Horse, the Charioteer, the Crow and the Cup, the River, the Whale, the Dolphin, the Southern Fish, and the Little Cloud, each with real star positions. Nine new mysteries: the World Egg, the Widening, the Great Year, the Long Sleep, the Edge, the Dust and the Stars, the Breath, the Far Traveler, and the Last Light. Research agents drafted the lore and passages and checked each passage word for word on an opened page of a public-domain translation, and three drawing agents drew the plates in `src/scenes/sky/art-zodiac.ts`, `art-figures.ts`, and `art-mysteries.ts`. A preparatory commit moved the Sky's palette and helpers to `ink.ts`, checked by comparing every plate's SVG before and after. The dome now names only the seven heavens.

**Findings:** naming all 36 figures on the dome buried it in labels. The Little Cloud's "candle seen through horn" was cut, because that comparison was made through a telescope. The Orphic tablet's translation is credited to Harrison's book, not to Gilbert Murray, because the page does not name the translator. Three lore claims rest on a single source: the Ram's link to Amun (Wikipedia), the Great Year's Timaeus line number, and "Scots" read as Irishmen in the Far Traveler.

**Left unfinished:** the weakest drawings are the human figures (the Kneeler, the Serpent-Bearer, the Hero, the Maiden), the Whale's body, the Charioteer's horses, and the Great Year, which reads as a diagram. They are first editions for the picture pass. The new plates need the owner's read for tone (`arb-y8k3`).

### 2026-10-19 (a picture language for each deck, with one test card each)

**Done:** at the owner's go-ahead, wrote a picture language for each deck into `DESIGN.md` (Deck Pictures): the Wood's bands of a tree, the Sky's above and below with the pilgrim acting out each plate's set-down and receive, and the Year's window with the season's palette, the sun at the term's height, the place, the named event, and a mark of the old Japanese kō. Redrew one test card per deck to it: the Aspen, Venus, and window 51 (persimmons, with the kō's crickets at the door). The Year's windows can now each carry their own picture (`src/scenes/year/windows.ts`, keyed by window number), falling back to the season landscape, over shared helpers in `src/scenes/year/ink.ts`. A before-and-after page for the owner's phone is at https://claude.ai/artifact/6et9u52aJGVqsjx8HU6U14.

**Findings:** the shared hill shape stopped four pixels short of every Year card's right edge, leaving a sliver of sky. It now reaches the frame. Venus's planet symbol overlay was dropped, since the lit ring marks the heaven and the language carries no glyphs. The stylesheet gained one token, `--art-fruit`.

**Left unfinished:** the owner's read of the three test cards. After that, the rest of each deck gets drawn to its language, the Sky's pilgrim moves into every plate's drawing (`OWN_PILGRIM` in `src/scenes/sky/art.ts` lists the plates that already draw their own), and the Year's windows gain a place each.

### 2026-10-20 (the Wood shows public-domain paintings)

**Done:** after using the decks, the owner found the drawn art too simple and asked for figures a reader can step into, as on a tarot card. Found candidate public-domain art for each deck, and the owner chose a source per deck: American landscape painting of the 1800s for the Wood, Doré with Flammarion, Verne, and NASA's Island Three for the Sky (pulp covers and busy colony art rejected as whimsical), and Hokusai and Hiroshige for the Year. Matched every card of all three decks to a verified Commons image on review pages the owner approved (Wood https://claude.ai/artifact/4H7vC6qYGR81tMjHyPF7JV, Sky https://claude.ai/artifact/UERrRCVV9x393cpgDqXCV4, Year https://claude.ai/artifact/GFrLVY4oNXdj53F8H8boq5). Recorded decision 0014. Built the Wood end to end: a `picture` record on each card, `npm run art:fetch` to make committed masters, WebP widths at build, the painting on a mat at its own shape with the name beneath, the credit in the book, no WebP in the service worker precache, and the drawn Wood faces deleted.

**Findings:** owner rules: no text in a picture (titles, captions, poems, labels), though signatures and seals stay. The whole picture shows and the card takes its shape. A card with no fitting picture leaves the deck, and in the end every card in all three decks found one. The drawn back is tall, and stacked with a wide painting it stretched every card into an empty block, which a phone test now catches. The old SVG face carried the card's circle and origin for screen readers, and the figure keeps that label. One Humbaba scan was 500 px wide and was replaced with a 2,705 px copy of the same painting.

**Left unfinished:** the Sky (`arb-lj8n`) and the Year (`arb-6d4h`), the rewordings the review page flags (`arb-igp1`), frame edges on a few Wood masters (`arb-k1j0`), and deck screenshot parity, which differs even against itself (`arb-0yit`).

### 2026-10-20 (the Sky and the Year show public-domain pictures)

**Done:** at the owner's go-ahead, switched the Sky and the Year the way the Wood went, each as a restructure commit (records and masters, parity clean apart from renamed bundle hashes) and a behavior commit. The Sky shows each engraving on a lapis mat with its name, and its book credits the work. The Year shows each print on a washi mat with the window's number and name, and its book credits both the world's print and the drawn one. The drawn Sky faces (`art-zodiac.ts`, `art-figures.ts`, `art-mysteries.ts`, `SKY_ART`) and the Year's landscapes (`windows.ts` and the season landscape colors) are gone. A workflow of agents fetched every approved picture, set a trim that removes text and scan margins, and a second agent checked each trimmed picture corner by corner for missed text. `verify:dist` now fails on a picture over 600 KB. The dome tests now take their star plates from `sky.yml`, so every fixed-star plate in the deck must have a figure on the dome.

**Findings:** 24 approved files were under 1,000 px or faded, and were replaced with large scans of the same plate or print, mostly the 1871 Berlin Dante, Polona, the Met, and the National Diet Library. 24 cards now show a different work, all checked against the card:
- The Sky: the Big Dipper now has the Mariner's "And I had done a hellish thing", because "So lonely 'twas" exists only at 600 px. The Long Sleep and the Last Light had Flammarion roundels at about 320 px, and the 1894 book scan on Commons is too harsh. They now have Doré's Sleeping Beauty and his Purgatorio Canto I (Dante and Virgil out again under the stars). A Wandering Jew plate was rejected for the legend's antisemitic history.
- The Year, where text could not be cropped without the subject (poems over birds, cartouches over Fuji, lettered umbrellas and stones): p10, p18, p19, p22, p29, p34, p35, p36, p37 (the Eastern Capital design of the same fireworks), p40, p44, p45, p47, p49, p53, p55, p59, p69.
- The Year, where two cards had picked the same design: p14, p15, p28.

Three pairs of Year cards had picked one print, and two more impressions of one design (Returning Geese at Katada) were caught only by eye. The source test cannot catch two impressions of one design. Wrapping the Year's cards in plain `div`s dropped the 12 px scroll margin every deck `figure` gets, so the drawn card stopped a fraction of a pixel short of the screen edge on a phone, failing about one run in three. The wrappers now get the margin. The Wood's phone tests aimed a click at a wisp that drifts on a CSS animation and missed about one run in eight, on the code before this work too, so they now dispatch the click on the wisp.

**Left unfinished:** the owner's review of the 24 different works (`arb-sevh`). On desktop the Year's two cards beside the ring are about 150 px wide, small for prints. The parity flake (`arb-0yit`), which showed again once on the Sky's cue.

### 2026-10-21 (the Wood's rewordings and frame edges)

**Done:** at the owner's go-ahead (`arb-igp1`, `arb-k1j0`), with the owner's note that only the phone layout matters. Agents redrafted each of the 29 Wood cards the review page flagged against the card's final painting, and a second agent checked every changed draft against its sources. Most flags were written for earlier matches or asked for the story to describe the picture, so 24 stories stay as they were. Five changed, one commit each: the Green Man and the Dryads lose a closing line that described the retired drawing, the Kodama's aside widens to the great trees of the American West for its Sierra sequoia, Shelter widens from rain to rain or noon sun, and Under the Juniper adds the ravens of 1 Kings 17:3-6, which its painting shows. Agents measured frame and scan borders on all 52 Wood masters, and 35 were trimmed and refetched. A corner-by-corner text sweep of the Wood, which the Sky and Year had and the Wood had not, found six more edge strips, trimmed in a second pass.

**Findings:** the Cernunnos watercolor carried Homer's handwritten note and dedication across its sky ("Sketch for the oil painting of this subject", "To C.S.F., with the compliments of Winslow Homer, Christmas 1891"), which the no-text rule forbids, and the top trim now removes it. Faint scratched marks on its foreground log are illegible and probably a scraped signature, so they stay. Eight Wood paintings had alt text such as "None visible.", copied from the research note on whether the picture holds a person, which a screen reader announced. They now describe the painting, and the picture test fails on a placeholder alt.

**Left unfinished:** the owner's review of the 24 substituted Sky and Year works (`arb-sevh`) and the parity flake (`arb-0yit`).

### 2026-12-15 (private servr candidate)

**Done:** Packaged Arbora for servr (`arb-74ki`, decision 0015). A Node build creates the site at `/` with `SERVR_ORIGIN`, then Nginx serves the built files at port 8080. The runbook records local verification, release, and rollback.

**Verification:** `npm run ci` reported 139 unit tests passed, 8 integration tests passed, `ok: dist verified under /`, `ok: dist verified under /arbora/`, and 60 end-to-end tests passed at each base path. `SERVR_ORIGIN=https://arbora.example.ts.net docker compose -f deploy/compose.yaml build app` reported `25 page(s) built`, `ok: dist verified under /`, and `Successfully tagged arbora-app:latest`. The container health check recorded `GET / HTTP/1.1` with status 200. The loopback smoke verified `.html` and slashless routes, the 25 sitemap URLs, hashed CSS, JavaScript and WebP, the service worker, and 404 responses.

**Left unfinished:** Private tailnet deployment and HTTPS verification are tracked in servr A02.

### 2026-12-15 (public servr release)

**Done:** The owner approved the move to https://arbora.tailcf72eb.ts.net/. Public checks passed for the homepage, nested pages, and hashed assets before GitHub Pages was retired. The old address returned HTTP 404 after retirement. The GitHub CI workflow runs the full test gate on pushes and pull requests targeting `main`. The [release runbook](deploy/README.md) covers shipping to the iMac from either development machine (`arb-wj6m`, servr A04).

**Verification:** `npm run ci` passed 139 unit tests, 8 integration tests, and 60 browser tests at each of the two base paths. Both 25-page builds passed distribution verification. The updated CI workflow has been checked locally and will get its first GitHub-hosted run after landing.

### 2026-12-23 (security headers and pinned base images)

**Done:** Every Nginx response, errors included, now carries a strict Content-Security-Policy, `nosniff`, frame denial, and `Referrer-Policy: no-referrer`, and the `Server` header no longer names a version (`arb-097404`, decision 0016). The browser tests serve the build under the headers in `deploy/nginx.conf`, and a shared fixture fails any test that sees a policy violation. Both base images are pinned by digest at the versions the tags named today, Node 22.24.0 and Nginx 1.30.9.

**Findings:** the service worker answers from its cache, and a cached page keeps the headers it arrived with. A header change alone would not have renamed the cache, so returning visitors would have kept pages without a policy. The cache name now hashes `deploy/nginx.conf` too.

**Verification:** without the headers, 3 of the 4 new security tests failed, and removing any one outside source, `data:`, or `style-src-attr` from the policy failed at least one test. With them, `npm run ci` passed 140 unit tests, 8 integration tests, and 64 browser tests at each base path. The image built from this branch, run as user 101 with no capabilities and a read-only root, passed `deploy/verify-container.mjs` and 22 browser tests, and `curl` showed the headers on `/`, a hashed script, a 404, and a 400.

**Left unfinished:** the change is on a branch and not deployed.

### 2026-12-23 (first principal review)

**Done:** Reviewed the core ideas and the visual experience, with mockups at phone size. The review proposes four bets, three foundations, and six work items. [Review](docs/arch-review/2026-12-23.md), [roadmap](docs/arch-review/roadmap.md)

**Findings:** Four lines credited to Marcus Aurelius, the Buddha, and Aristotle fail a source check, and the Hafiz readings are Daniel Ladinsky's own poems. Relighting a painting by the hour looked like a photo filter, and a depth effect split a painted figure in two, so both ideas were dropped. A picture can persist across pages under the current security policy, but the page scripts run once and leave Today blank.

**Left unfinished:** No work items are filed. The owner chooses the bets first.

### 2026-12-23 (the new Today, checked quotations, and the equinox sheet)

**Done:** Built the approved recommendations. Today opens inside the window's print, draws back to show all of it, and gives a text and an answer (`arb-a5c31c`, `arb-5d8be2`, decision 0017). One clock now decides the window, season, and hour (`arb-0d248d`). Passages are named by their opening words and Today points at them (`arb-fcfg`, `arb-ceno`), and the canon wording wins (`arb-g4c9`). A source check of 240 lines removed 20, changed the wording of 15, and corrected the credit of 71 (`arb-3b59ab`, `arb-w81y`, decision 0018, [results](docs/research/quotation-check-2026-12-23.md)). The spring equinox sheet is linked from Rituals (`arb-3097f7`, decision 0019). The shuffle buttons are gone, and so is their bug (`arb-uzsg`).

**Findings:** The ancestral page had a garbled Amichai poem and a wrong word in Milosz, both restored. A new `.day` class on Today hid the Sky's dome at noon, because the Sky uses the same name. The Sky's daytime test caught it.

**Verification:** 190 unit tests, 9 integration tests, and 70 browser tests at each base path passed. A text comparison of every other page against the previous build showed only quotations, credits, and the sheet link. The thirteen windows, a window with no pair, reduced motion, and an iPhone SE size were checked by eye.

**Left unfinished:** 59 windows have no pair. Four modern lines on Principles and Science could not be settled and are listed in the results. `npm audit` reports 8 advisories in the build tools, one critical, in Vite.

### 2026-12-23 (a painting opens every page)

**Done:** Carried Today's look through the site at the owner's request (decision 0020). Every page but the decks opens inside a public-domain painting, 53 in all, and takes its two colors from it (`arb-41e679`). Principles, Practices, Rituals, and Cosmology became introductions with doors to 33 chapter pages (`arb-1cb897`). Home opens on the current window and leads into Today (`arb-b27f73`). The canon has a painting per page and one reading order (`arb-8fe6bb`, `arb-nldp`). The decks fill the screen from the first pixel (`arb-f6b1b8`). The Tree is a list of links, since its diagram's labels were about 6 px tall on a phone (`arb-yq84`). The dark scheme and its color literals are gone (`arb-748i`), and the build checks links into pages (`arb-waph`).

**Findings:** Mystic Voices had no way onward, because the canon's links formed two broken chains. The build never checked that a link into a page landed anywhere, so splitting pages could have broken one unseen. The decks took their side margins from the old page wrapper and lost them with it, which only the screenshots showed.

**Verification:** `npm run ci` passed 314 unit tests, 10 integration tests, and 71 browser tests at each base path. The 13 painting tests were then added to the phone run, where they had been left out, and passed under `/arbora/`. Every line of text on the old build was looked for in the new one, and only the parts cut from Home and one label on the Canon are gone. No old in-page link lost its place outside Home and Today. About 45 views were checked by eye at iPhone 15 and SE size in Chromium.

**Left unfinished:** Not tried on a real iPhone. Fonts still load from Google (`arb-7r1s`).

### 2026-12-24 (new releases show at once, and the paintings work on an iPhone)

**Done:** Pages now come from the server whenever the reader is online, and from the saved copy only when offline (`arb-cc1c4f`, decision 0021). Hashed styles, scripts, and pictures still come from the saved copy first. The opening measures itself again once the stylesheet applies, and ignores the browser toolbar growing or shrinking. Links into a page jump to their place instead of gliding (`arb-60868b`, fixed the same day in another session), and a deck loads at once, so reloading below it no longer leaves it blank. The phone tests now also run in WebKit, the engine every iPhone browser uses, here and on GitHub.

**Findings:** The owner opened the site after the redesign and saw the old Home with its broken menu. The server had the new site, and the service worker had answered with the saved page first. Checking the new menu in WebKit showed a second fault: WebKit runs the page script before the stylesheet applies, so the painting was measured at its full height, filled the screen far too large, and never drew back properly. Every painted page had this, and Chromium never showed it. A third was a link into the canon stopping about 900 px past its heading, because the page shrank under the glide when the fonts loaded.

**Verification:** Each fault was reproduced by a failing test or trace first. A stale saved page gives way online and still opens offline. The painting tests fail in WebKit on the old script and pass on the new one. Links into the Stoics missed 72 of 72 times in Chromium and 2 of 72 in WebKit, and none after. An independent reviewer passed the change in WebKit and named the toolbar risk, which a test then reproduced as an 81 px jump.

**Left unfinished:** A weak signal has no time limit, and a picture that cannot load shows a broken icon (`arb-ec9b49`). Not tried on a real iPhone.

### 2026-12-24 (the decks become cards again)

**Done:** Rebuilt the three decks from the approved proposal (`arb-8f94b7`, decision 0022). The Wood opens on a fan of backs, the Sky on tonight's real stars, and the Year on this week's print. The Wood has 36 cards and the Sky 40, nearly all with new pictures. Three of the Year's prints changed: weeks 7, 15, and 69. The four deck pages have new text. The decks now run in WebKit in the test suite.

**Findings:** WebKit measured the Sky before the stylesheet applied, and every star bunched at the top. "Draw for the table" on the Wood's own page changed the address and dealt nothing. The close button on every sheet scrolled away, because a finished animation still held the sheet. A Today test failed about one cold start in six, because it scrolled before the fonts loaded.

**Verification:** Every remaining card's words were compared with the old deck and match. Every card was looked at as it fills a phone screen. An independent reviewer sent the first version back with ten faults and checked the fixes in WebKit.

**Left unfinished:** Not tried on a real iPhone. The question of substituted works (`arb-sevh`) now concerns only the Year.
