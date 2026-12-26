# Arbora

A syncretic, non-theistic religion of interconnection, deep time, and presence, published as a static Astro site at https://arbora.tailcf72eb.ts.net/. The one rule that matters most: curate from existing traditions, never invent. If the owner's local `CHARTER.md` exists, read its Part 0 and Part 2 before touching any content. It is gitignored and absent from fresh clones, so otherwise work from the content rules in `README.md` and `VISION.md`.

This repo follows `~/.claude/CLAUDE.md` in full. This file adds only what is specific to this repo and not derivable from the code.

## Reading order

1. `VISION.md`: problem, utility and craft goals, non-goals, settled scope.
2. `ARCHITECTURE.md`: modules, data flow, the graphics convention, and the Shape the code holds to.
3. `STATE.md`: Current State, then the newest Log entries.
4. `docs/decisions/README.md`: index of decision records. Read one before revisiting the choice it records.
5. `tk ready`: what to work on.

Also: `DESIGN.md` (design language, where `src/styles/tokens.css` wins on any value) and `docs/research/mirrors-for-the-mind.md` (the survey of oracle traditions the decks are built on: the seven-part anatomy, where traditions diverge, why they work, failure modes, and design principles). Read the research before designing or extending a deck.

## Commands

```bash
npm install
npm run dev                  # local server
npm run ci                   # same gate as the GitHub CI workflow
npm test                     # unit tests
npm run test:integration     # builds temp copies with injected content defects
npm run test:e2e             # Playwright against dist/, after npm run build
npm run build:parity         # build with the original site's SITE and base, for parity
npm run parity -- --base <ref> [--no-screenshots] [--allow-missing a,b]
```

`npm run parity` compares `dist/` to a git ref (default `HEAD~1`) and reports differences in text, head tags, ids, links, computed styles, routes, and screenshots across 9 configurations. It takes about 4 minutes with screenshots and seconds with `--no-screenshots`. `baseline/pre-astro` is the tag of the original hand-written site.

## Session protocol

Start: read `STATE.md` Current State, run `tk ready`, `tk start <id>`. `tk ready` lists `type: owner` tickets too. Those are the owner's to resolve, so skip them and pick the next one down.

End: `tk close <id>` (or `tk add-note <id>` with what remains), append a dated entry to the `STATE.md` Log, refresh Current State, commit. A non-trivial decision gets a record in `docs/decisions/` in the same commit. Anything only the owner can resolve becomes `tk create ... -t owner`.

Before pushing, run the tests of what you changed. Then push `main` without asking. The push runs formatting, types and unit tests first and `npm run ci` in the background, and `work pushed` waits for that. GitHub runs the same checks on pushes to `main` and pull requests targeting it. The iMac deploys it to the public site within about a minute, and the owner reviews it there. The [release runbook](deploy/README.md) covers the post-deploy checks and `servr ship arbora`, which deploys without waiting for the poll.

## Invariants

Breaking one of these is a defect, not a tradeoff.

- A restructuring commit passes `npm run parity` against the previous version with zero differences. A behavior change is its own commit, and the parity run then shows only the intended differences.
- Every page keeps its path on the current origin (`docs/decisions/0002`).
- Content moves verbatim. Rewording, deduplicating, or normalizing a quotation is a separate commit. Where two copies disagree the canon's wording stands, checked against its source (`docs/decisions/0018`).
- Every page but the three decks opens inside a painting recorded in `src/content/paintings.yml`, and its colors come from that painting (`docs/decisions/0020`).
- Facts have one home. Adding a quotation, invocation, principle, or Today reading means editing a content file, not markup.
- Content goes in YAML values and `.mdx`, never `.md`, so the prose hook does not reject its em dashes.
- `src/styles/index.css` is the only importer of stylesheets and no CSS uses `@layer` (`docs/decisions/0005`).
- Write `-webkit-backdrop-filter` before `backdrop-filter`. The minifier drops the unprefixed one otherwise.

## Recipes

- **Add a quotation:** find its source first, then append `{id, text, attribution, checked}` to `src/content/passages/<page>.yml`. The id is the page and the opening words, and `checked` is the page you read it on. Say so in the attribution when it is adapted or abridged. Add `cite`, the full credit, if it will also be shown away from its page. Then add `<Passage id="..." />` where it belongs in `src/content/canon/<page>.mdx`. Text uses `*em*` for italics, `[text](url)` for links, and newlines for verse breaks.
- **Add a canon page:** create `src/content/canon/<id>.mdx` with the frontmatter in `src/content.config.ts`. It is served at `canon-<id>.html`. Give it a place in `ORDER` in `src/lib/canon.ts` and a painting named `canon-<id>`. The build stops without either.
- **Add a chapter** (a principle, season, rite, or story): create `src/content/chapters/<page>-<name>.mdx`, list it under `chapters` in `src/content/pages/<page>.mdx`, and give it a painting. It is served at `<page>-<name>.html`.
- **Add a painting:** append a record to `src/content/paintings.yml` whose id is the page's file name, with a Commons source, `ground` and `ink` taken from the picture, and `focus`, the horizontal percent to stand in. Run `npm run art:fetch paintings`, commit the master, and look at the page at phone size. `tests/unit/paintings.test.ts` checks the contrast and that no picture hangs twice.
- **Add a portion:** append an entry to `src/content/portions.yml` with the window (1 to 72), and two passages from different traditions. The print and its colors are already in `decks/year.yml`. Look at `today.html#window-<n>` at phone size.
- **Add a printed sheet:** append an entry to `src/content/sheets.yml` and link `<id>.pdf` from Rituals. The build stops if a panel overflows.
- **Add a Today reading:** add a passage id to `readings` in `src/content/today.yml`. Readings show only in windows with no portion. The pick is `dayOfYear % length`, so adding or removing one changes which reading every day maps to.
- **Add a styled component:** put its CSS beside it and add one `@import` line to `src/styles/index.css` in cascade order.
- **Add browser behavior:** one file in `src/scripts/`, started from `main.ts`. Put any logic worth testing in `src/lib/` first.
- **Add a deck card:** append an entry to `src/content/decks/wood.yml` or `sky.yml` with a `picture` record (title, artist, year, Commons file page, license, alt, `focus` as the horizontal and vertical percent the full-screen crop keeps in view, and an optional `trim` in percent that cuts away any text), then run `npm run art:fetch <deck>`, check the contact sheet in `.art/` by eye, and commit the master. The Year's pictures are a list beside its 72 windows, shared with Today, and `npm run art:fetch stage` makes them. A card needs a strong picture with someone in it, or it does not join (`docs/decisions/0022`). A passage is `{text, attribution}` or `{ref: <canon passage id>}` when the canon already holds it. Wood cards in the Passage circle also need `question` and `table`.
- **Add a scene:** a directory under `src/scenes/` with `index.ts` exporting `mount(root, env)`, a loader line in `src/scripts/scenes.ts`, colors as `var()` tokens defined in `src/components/Deck.css`, and `env` for the clock, random, and storage. See `ARCHITECTURE.md`, Graphics convention.

## Traps

- `CHARTER.md` holds personal details about the owner. It is gitignored and was purged from history on 2026-10-18 (`docs/decisions/0007`). Never track it, stage it with `git add -f`, or copy biographical details from it into site content, commits, tickets, or docs.
- `.parity/` holds the recorded font HAR and built copies of old refs. It is gitignored. Delete `.parity/fonts.har` to re-record, then rerun the baseline self-comparison before trusting any result.
- Parity candidates must be built with `npm run build:parity`. A different `SITE` changes the `og:image` and fails the head check.
- Today's output depends on the date, the sun's height at the reader's place, and the time zone. The harness freezes the clock. Do not compare it by hand. `today.html#window-<n>` opens any window.
- `tests/unit/daily.test.ts` keeps the original day-number formula as an oracle, including its off-by-one in the first hour of each day under daylight saving time (`arb-65hn`). Fixing the bug means replacing that test.
- The `iphone` Playwright project runs the opening, Today, and the decks in WebKit, the engine of every iPhone browser. The decks run there too. The `phone` project is Chromium at an iPhone viewport. WebKit can run page scripts before the stylesheet applies, so never trust one measurement taken at startup.
- The prose pre-commit hook rejects em dashes and semicolons in added Markdown lines and in comments. Rendered copy in HTML, YAML values, and `.mdx` is exempt.
- Deck elements toggled with the `hidden` attribute also carry `display` rules, so `Deck.css` has a doubled-class `[hidden]` rule that outranks them. Keep it.
- `deploy/nginx.conf` sends a strict Content-Security-Policy that `npm run dev` does not. A new outside origin or inline script works in development and is blocked in production, and `npm run test:e2e` catches it. Specs import `test` from `tests/e2e/test.ts`, not from Playwright, to get that check.
- The Wood's fan listens to the pointer, so a test presses, slides, and releases with `page.mouse`. A press during a page cross-fade is lost.
- `wood.html#table` changes the deck in place, because following it from the Wood itself loads no new page.
