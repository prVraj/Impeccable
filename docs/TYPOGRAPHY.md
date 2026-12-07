# Typography

The site's own text (header, sidebar, docs pages, search, home, 404) is set from one small type scale. Library items keep their own type; this is only for the site around them.

Every string has one job, and the job decides its style. A style is the whole set: size, line height, letter spacing and (for headings) weight. Each one is a Tailwind token in `app/globals.css` (`@theme`), so `text-heading-24` gives you all of it at once.

## The tokens

| Token | Size / line height | Spacing | Weight | Use |
| --- | --- | --- | --- | --- |
| `text-heading-48` | 48 / 56 | -0.03em | 600 | Home hero, desktop only |
| `text-heading-40` | 40 / 48 | -0.03em | 600 | Page titles on desktop; home hero on phones |
| `text-heading-32` | 32 / 40 | -0.025em | 600 | Page titles on phones |
| `text-heading-24` | 24 / 32 | -0.015em | 600 | Docs section titles (Prompts, Usage, Props) |
| `text-heading-20` | 20 / 26 | -0.01em | 600 | Sub-sections, dialog titles |
| `text-heading-16` | 16 / 24 | 0 | 600 | Card titles, small headings, the wordmark |
| `text-copy-18` | 18 / 28 | +0.01em | 400 | The lead under a page title, desktop |
| `text-copy-16` | 16 / 24 | +0.01em | 400 | Docs paragraphs. Add `max-w-prose` so lines stay under about 75 characters |
| `text-copy-14` | 14 / 20 | +0.01em | 400 | Card text, hints, table cells |
| `text-copy-13` | 13 / 18 | +0.01em | 400 | Short lines where room is tight (card blurbs) |
| `text-label-18` / `16` / `14` / `13` / `12` | one line | +0.01em (12: +0.015em) | 400; 500 or 600 for anything you click (see below) | Menus, sidebar, tabs, meta, buttons in the tab bar |
| `text-label-11` | 11 / 16 | +0.02em | 400 or 500 | The floor: New chips, counts, keycaps only |
| `text-code-13` / `text-code-12` | 13 / 20, 12 / 16 | 0 | 400 | Code blocks, install command, prop names |
| `text-code-inline` | 0.875em | 0 | 400 | Code inside a sentence: one step smaller than the words around it |

Rules that come with it:

- **No other sizes.** No 15px, 12.5px or 10px. A size one pixel off a step looks like a mistake, not a level.
- **Two text colours.** `--fg` for what people read and act on, `--muted` for what supports it. `--faint` is too light to read: use it only for icons and placeholders.
- **Hierarchy comes from size first, then weight, then colour.** Emphasis never changes the size.
- **Headings** get `text-balance`, **paragraphs** get `text-pretty`.
- **Numbers that sit in a column or change** (counts, timers) get `tabular-nums`.
- **Words:** sentence case for buttons and messages ("Go home", "Browse components"), curly quotes and apostrophes (’) in visible copy.
- **Letter spacing (2026-11-30):** Geist is a narrow face, so text sizes (12 to 18) open up a touch (+0.01em) and headings only tighten a little as they grow (0 at 16, -0.03em at 40 and 48). Letters never touch: an easy read beats a dense look.
- **Weight by job:** words people read are 400. Words people click to move around (tabs, "On this page", sidebar and menu group names) are 600, or 500 for a long list of section links. Sidebar and phone menu items are 400, so an item never reads like the group name above it. Gray and semibold reads calm and clear; colour, not weight, marks where you are.
- **Sidebar:** group headings are `text-label-14` at 600 in `--fg`; items are `text-label-14` at 600 in `--muted`, and the page you are on turns `--fg` on a very light gray pill (`--fg` at 6%). Even 2px gaps between items.
- **Cards on /components:** small and calm, four a row on wide screens: name `text-label-14` at 600, one `text-copy-13` line in `--muted`. No chips, labels or guide lines on the card: the sidebar and search already show what's new.
- **Inputs** are 16px or larger, so phones don't zoom in on focus.

Buttons have their own sizes in the button system (`docs/BUTTONS.md`); don't set type on a `<Button>` by hand.

## Template scale (Ember only, 2026-12-05, retuned 2026-12-07)

The Ember template (live preview at /templates/ember/preview) has its own scale, as CSS variables on `.lp` in `components/templates/ember/landing.css`. It is used only there; the rest of the site keeps the tokens above. Fonts: Geist for headings, numbers, wordmarks and footer column titles (`--lp-heading`); Inter for everything people read (`--lp-sans`, loaded only on that page, with its optical size axis); Geist Mono for badges, eyebrows, step numbers and the terminal. Text color is hsl(0 0% 92%) (#EBEBEB), never pure white. Body text (Inter) is always 400, never medium.

| Token | Desktop (1024+) | Tablet | Phone | Font, weight | Tracking | Use |
|---|---|---|---|---|---|---|
| display | 64/68 | 56/60 | 40/44 | Geist 500 | -0.025em | Hero H1 only |
| h2 | 48/52 | 40/44 | 32/36 | Geist 500 | -0.025em (-0.02em phone) | Section titles |
| statement | 32/40 | 24/32 | 20/28 | Geist 500 | -0.015em (-0.01em phone) | The big statement paragraph |
| stat | 48/52 | 40/44 | 32/36 | Geist 500 | -0.025em, tabular | Numbers |
| h3 | 20/28 | 20/28 | 18/24 | Geist 500 | -0.01em | Card and feature titles |
| lead | 18/28 | 18/28 | 16/24 | Inter 400 | 0 | Support text, max 56ch |
| body | 16/24 | 16/24 | 16/24 | Inter 400 | 0 | Card text, answers |
| small | 14/20 | 14/20 | 14/20 | Inter 400 | 0 | Footer, captions |
| nav | 14/20 | 14/20 | 16/24 | Inter 400 | 0 | Nav links |
| mono-label | 12/16 | 12/16 | 12/16 | Geist Mono 500 | +0.08em, uppercase | Badges, eyebrows, step numbers |

Every size sits on the font-master scale (no 15, 22, 26, 30, 36, 44 or 52px) and every line height on the 4px grid. Headings are 500, not 600: white on near-black already looks heavier. Inter keeps its own spacing (0) at text sizes. Heading tracking was opened by 0.005em on the user's ask (2026-12-07): Geist looked too tight on this black. The terminal in Features uses 13/20 mono (12/18 on phones) as code text.

## Template scale (Northfold only, 2026-12-05)

The Northfold template (live preview at /templates/northfold/preview) has its own scale, as CSS variables on `.nf` in `components/templates/northfold/northfold.css`. It is used only there. Fonts: Newsreader (a serif with an optical size axis, loaded only on that page) for headings, numbers and quotes; Geist for everything else; Geist Mono for small labels.

| Token | Desktop (1024+) | Tablet | Phone | Font, weight | Tracking | Use |
|---|---|---|---|---|---|---|
| display | 76/80 | 60/64 | 44/48 | Serif 400 | -0.025em | Hero H1 only |
| h2 | 52/56 | 40/44 | 34/40 | Serif 400 | -0.02em | Section titles, work card client names |
| service | 56/60 | 44/48 | 34/40 | Serif 400 | -0.02em | The four service rows |
| stat | 56/60 | 48/52 | 40/44 | Serif 400 | -0.02em, tabular | Numbers and prices |
| quote | 34/44 | 28/36 | 24/32 | Serif 400 | -0.01em | Testimonial quote |
| h3 | 20/28 | 20/28 | 18/24 | Sans 500 | -0.01em | Card, step and plan titles |
| lead | 18/28 | 18/28 | 16/24 | Sans 400 | +0.01em | Support line under a title |
| body | 16/24 | 16/24 | 16/24 | Sans 400 | +0.01em | Card text, answers |
| small | 14/20 | 14/20 | 14/20 | Sans 400 | +0.01em | Labels, captions, footer |
| nav | 14/20 | 14/20 | 18/24 (menu sheet) | Sans 500 | +0.01em | Nav links |
| button | 14/20 | 14/20 | 14/20 | Sans 500 | +0.01em | Buttons (40px tall in the nav, 44px elsewhere, 48px on phones) |
| mono | 12/16 | 12/16 | 12/16 | Mono 500 | +0.04em (+0.08em in capitals) | Badges, numbers in pills, "Includes" |

The serif sizes are kept as the brief set them (hand-tuned display sizes, so 52, 76 and 34 are allowed here); their line heights sit on a 4px grid. The sans sizes are snapped to the site scale: no 15 or 17px anywhere. Headings are serif 400 because the serif already carries the weight; card titles in sans use 500.
