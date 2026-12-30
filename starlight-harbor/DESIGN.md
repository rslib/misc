# Design

These notes are for version 0.0.1 of the theme.

## Who it is for

rslib makes small tools for developers and coding agents.
The readers come to find a command, copy it and read what it prints.
The page must look calm and make that quick.

## The idea

A navy header and navy command boxes stand on a white page.
Everything else is flat, with thin lines in place of colored panels.
The header holds the project, the version, a link to the docs and the search, because a reader checks those first.
Navy inside the page always means something to run or to read as code.

## Layout

- The site menu is on the left and the page contents are on the right.
  Each one scrolls alone, so a long site menu never hides the page contents.
- The site menu scrolls to the current page when a page opens.
- Below 1152px the page contents move to a bar at the top.
  Below 800px the site menu moves behind a button.
- The text column is 44.375rem wide.
- The site title and the menu icons start on one line.
- The search box is on the right of the header, so it stays in one place on every page.
- The `Docs` link opens the first page of the menu, because a home page has no menu to show the way.
  On a phone it hides where the menu button shows.
- Pages in a menu group hang from a line under the group icon.
- Short facts of one kind share one box with lines between them, not a card each.
  The page links and the cards both do this.
- The edit link is under the page contents, or at the end of the page when there is no room.

## Palette

| Role                  | Light     | Dark      |
| --------------------- | --------- | --------- |
| Page                  | `#ffffff` | `#111d30` |
| Lines                 | `#d6e1f0` | `#344b68` |
| Header, command boxes | `#112744` | `#081526` |
| Headings              | `#10233f` | `#f0f5fe` |
| Body text             | `#32445e` | `#d6e0f2` |
| Accent                | `#174fba` | `#9cc4ff` |

Blue marks links, focus, the current place, notes, tips and the nightly notice.
Yellow marks an older release and a caution, and red marks a danger.
A new color needs a new meaning, so a tip shares the blue of a note.
A tip has no icon unless the page picks one, and a rocket never shows because it is Starlight's default.
Text passes WCAG AA (4.5:1) in both modes.

Code uses the Night Owl theme in both modes, because command boxes are always navy.

## Type

| Role           | Face          | Why                                              |
| -------------- | ------------- | ------------------------------------------------ |
| Text, headings | IBM Plex Sans | a plain technical sans with clear `l`, `I` and `1` |
| Code           | OpenMono      | wide open shapes that stay clear at small sizes  |

Ligatures are off in code, so `--flag` shows as the two dashes that a reader types.

## Version menu

- The button always shows the version of the page, also before the list loads and with no JavaScript.
- The list is read when a page opens, not at build time.
  A build for an old release is never made again, so it cannot hold the list itself.
- A notice shows only when the reader is not on the stable docs.
  It sits in the text column and scrolls away with the page.

## How it is built

The theme is a Starlight plugin.
It adds its CSS files to `customCss`, sets the Expressive Code options and overrides `SiteTitle`, `Banner`, `PageTitle`, `Sidebar` and `PageSidebar`.
All theme rules sit in the `harbor` cascade layer, which comes after Starlight's layers.
A site's own CSS has no layer, so it always wins over the theme.

`commands.ts` is an Expressive Code plugin that adds the copy button for each command.
Starlight's `<Code>` component reads its options as JSON, which drops plugin functions.
A small Vite step in `index.ts` puts the plugin back there.
