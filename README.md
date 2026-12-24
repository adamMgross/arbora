# Arbora

A syncretic, non-theistic religion of interconnection, deep time, and presence. This is a living project and the canon is never closed.

Astro builds the static site, which the iMac serves at https://arbora.tailcf72eb.ts.net/. Content lives in `src/content/` as YAML and MDX, validated at build time.

## Run it

```bash
npm install
npm run dev     # local server
npm run ci      # everything the GitHub CI workflow runs
```

Node 22.22 or newer. `npm run build` writes the root-path build to `dist/`. `npm run build:prod` builds for the `/arbora/` subpath that CI also tests.

## Layout

```
src/content/    canon, prose pages and their chapters, the paintings, quotations, invocations, principles, Today's readings and portions, the printed sheets, the decks' cards
src/pages/      routes ([slug].astro serves every canon, prose, chapter, and deck page)
src/layouts/    page shells
src/components/ markup pieces, with a stylesheet of the same name where they have one
src/lib/        pure logic, including the sky math and the window calendar
src/scripts/    browser behavior, one module per concern
src/scenes/     the three reflection decks, loaded only on their pages
src/styles/     tokens, base, opening, prose, and page-level styles, imported by index.css
integrations/   build-time generation of the service worker
tests/          unit, integration, end-to-end, and the parity harness
docs/decisions/ why things are the way they are
```

## For agents and collaborators

Read `CLAUDE.md` first. It gives the reading order, the commands, and the traps. The owner keeps a founding document, `CHARTER.md`, locally and out of the repository. If it is present on your machine, read it before touching content. If not, the rules below are the working summary.

Key rules for content:

- Curate, don't invent. Pull from existing traditions.
- The canon is never closed, but it stays lean. Use the three-tier system.
- Ancient traditions are primary. Modern writers are secondary.
- Multiple genres, not one voice. Loose practices, not rigid prescriptions.

## Deployment

The GitHub CI workflow runs `npm run ci` on pushes to `main` and pull requests targeting it. Pushing `main` deploys the public site. [Release runbook](deploy/README.md)
