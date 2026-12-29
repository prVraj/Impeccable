/* ---------- Commit Bars ----------
 * Install: adds the exact component; asks only where it goes and whose commits it shows.
 * Blend: asks four short questions, then fits it through the component's own props. */

import { BY_DAY, GIT, GITHUB } from "./real-data";

const COMMIT_BARS_ONE_LINE =
  "A year of commits, one block per day, in three views of the same blocks: 3D bars you can turn, a flat calendar, and one stacked bar per week. A click on a bar opens a card with the commits, the date and the peak time.";

const COMMIT_BARS_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/commit-bars.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the bars are drawn on one 2D canvas and the rest is HTML and CSS.
- JavaScript project? Name the file \`commit-bars.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/commit-bars.tsx\`
- Keep these exports and their names: \`CommitBars\`, \`CommitBarsProps\`, \`CommitDay\`, \`CommitBarsView\`, \`CommitBarsFact\`, \`CommitBarsLabels\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the CSS block and the tuning values at the top (\`CELL\`, \`CORNER\`, \`TALL\`, \`LENS\`, \`TIP_MS\`, \`TIP_SPREAD\`, \`GROW_MS\`, \`GROW_SPREAD\`, \`PRESS_MS\`, \`LEAVE_MS\`, \`TURN_PER_PX\`, \`SHADES\`, \`DIM\`, \`NARROW\`, \`NARROW_CELL\`) exactly as written. They are the design.
- Keep the fallbacks: the total and the dates are normal text in the page; the chart is a real slider for the keyboard and screen readers (arrow keys, Home, End, Enter, Escape) that says each day's date and commits; a finger that scrolls up or down scrolls the page; it draws only while something moves and it is on screen; with \`prefers-reduced-motion: reduce\` nothing grows, tips or rolls, the new view is simply there.`;

const COMMIT_BARS_DATA = `## The numbers

\`days\` is a list with one entry per day: \`{ date: "2026-12-29", count: 10 }\`. Days that are missing count as 0. Two more fields are optional: \`hours\` (24 numbers from midnight, they draw the day's chart and name its peak time) and \`details\` (extra rows on the card, \`{ label, value }\`).

Never invent numbers for a real person. Until the real ones are connected, tell me the page shows sample data.

There are two ways to real numbers. Use the first one when the peak time matters, because GitHub's calendar has no time of day.

**1. From git, with the peak time.** Save the commit times once (or in the build), then count them with this helper on the server:

\`\`\`bash
${GIT}
\`\`\`

\`\`\`ts
// lib/commits-by-day.ts
${BY_DAY}
\`\`\`

**2. From a GitHub profile, without the peak time.** It needs a token on the server:

\`\`\`ts
// lib/github-days.ts
${GITHUB}
\`\`\``;

const COMMIT_BARS_HOW = `## How the bars work

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **One set of blocks.** Every day is one block with rounded edges, in a column per week. The three views never swap a picture; the same blocks move to a new place while the camera moves with them.
2. **3D.** The busiest day is 6.4 blocks tall and the others are in true proportion. You look down on the year at 34 degrees, turned by 8, and the far end is a little smaller. The top of a block is lighter and its side darker than its front, so it reads as solid.
3. **2D.** The camera climbs until it looks straight down, the bars sink to flat squares, and the weekday names fade in.
4. **Bar.** The camera comes down to the ground, and the seven blocks of each week slide together and stack up into one bar, Sunday on top as in the calendar. Under the pointer the bar comes apart into its days again.
5. **The move.** Each week takes 950ms with a soft start and end, and the last week starts 380ms after the first, so the change runs through the year from left to right.
6. **Shade.** Four levels toward the bar color, plus a very faint one for days without commits. The levels are measured on the usual busy days, so one wild day doesn't make all others pale.
7. **A click.** The bar gives way a little and springs back, turns to the accent color, and all other bars step back toward the page. The card grows out of the bar in about half a second. Its 24 hour bars grow one after the other and the peak hour has the accent color. Closing takes 150ms. Click another bar and the same card glides there, and only the digits that change roll.
8. **Turning.** A drag turns the chart all the way round, with a little glide after you let go, and the drawing order follows the camera, so it is right from every side. The month names move to the side that faces you. The round arrow turns it a quarter; the curved one, there only after a turn, goes back to the first angle.
9. **On a phone.** Under 460px about five months fit. A slim slider under the chart moves through the year, and so does a sideways swipe in 2D and Bar. The card opens above the bar instead of beside it.`;

export function installPrompt(tsSource: string) {
  return `# Commit Bars

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${COMMIT_BARS_ONE_LINE}

## Before you build: one question

Look through this project first: its pages and sections, whether it is a git repository, and whether it already talks to GitHub. Then ask me this in one message and wait for my answer:

- **Where should it go, and whose commits does it show?** Suggest the 1–3 places that fit best (for example a portfolio's about section, a team page, or an open source project's page), each with the numbers you'd use: this repository's git log, or a GitHub profile I name.
  *Why: the chart is only as good as its numbers, and git also knows the hour of every commit, which GitHub's calendar doesn't. So the place and the source are one choice.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The blocks are the design: one block per day that never gets swapped for another chart, the camera that climbs for 2D and comes down for Bar, the days that stack up into a week, the shaded sides, the one accent color on the open bar and its peak hour, and the card that grows out of the bar. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file, the helper for my numbers and the one place I picked. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card around the chart, the Type dropdown and the sample year.

${COMMIT_BARS_SHARED_BUILD}

${COMMIT_BARS_DATA}

## Use it

\`\`\`tsx
import { CommitBars } from "@/components/ui/commit-bars";

export function MyYear({ days }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <CommitBars days={days} profile={{ label: "GitHub", href: "https://github.com/you" }} />
    </section>
  );
}
\`\`\`

- It is as wide as its parent and looks best at 700px or more. It has no background of its own.
- The open card may reach a little past the chart. Don't put it in a box with \`overflow: hidden\`.
- If the numbers are contributions and not only commits, set \`labels={{ commit: "contribution", commits: "contributions" }}\`.

${COMMIT_BARS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The first time it is seen the bars grow from left to right. The switch moves the same bars from 3D to flat to one bar a week.
- A click on a bar opens the card with the right date and number of commits. Compare one day with the source of the numbers. With \`hours\` it names the peak time; without them that row and the small chart are not there.
- In 3D, dragging turns the chart all the way round and no bar shows through another one.
- With the keyboard: Tab shows a ring round the chart, the arrow keys walk through the days, Enter opens the card, Escape closes it.
- It looks right in light and dark mode (check both).
- On a phone, a tap opens a day, the slider moves through the year, and swiping up or down scrolls the page.
- With \`prefers-reduced-motion: reduce\`, the views change without the camera move.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where the numbers come from, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/commit-bars.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Commit Bars, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${COMMIT_BARS_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages and sections, whether it is a git repository, whether it already talks to GitHub, and its theme: color variables, Tailwind or shadcn theme, light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and whose commits does it show?** Suggest the 1–3 places that fit best (a portfolio's about section, a team page, an open source project's page), each with the numbers you'd use: this repository's git log, or a GitHub profile I name.
      *Why: git also knows the hour of every commit, which GitHub's calendar doesn't, so the source decides whether the card can name a peak time.*
   2. **Which view comes first?** 3D (suggested when it is a highlight of the page), the flat calendar (suggested on a calm or dense page), or one bar per week (suggested when the trend matters more than single days). Also: keep the switch to the other views (suggested), or show only this one.
      *Why: it is what people see before they touch anything.*
   3. **The colors?** Bars in my text color with my brand color on the open bar (suggested), or bars in my brand color too. Name the variables you'd use.
      *Why: the accent marks the one day people are looking at, so it should be the color they already know from me.*
   4. **What does the card say?** Peak time, streak and how the day compares to a usual one (suggested), only some of these, or also a row of my own, like the project I worked on.
      *Why: the card is the story behind a bar, and every extra row makes it slower to read.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief: one line for the place and the numbers, the first view, the colors and the card, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and the numbers: where it is rendered, \`days\`, \`profile\`, and \`labels\` for the words.
- The first view: \`defaultView\`, and \`views\` when only one or two should be offered.
- The colors: \`color\` and \`accent\` as my theme variables.
- The card: \`facts\` for its rows and their order, and \`details\` on a day for my own rows.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The blocks are the design: one block per day that never gets swapped for another chart, the camera that climbs for 2D and comes down for Bar, the days that stack up into a week, the shaded sides, the one accent color on the open bar and its peak hour, and the card that grows out of the bar. Keep them exactly as in the source. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component, the helper for my numbers and the place I picked, no restyling, and none of the website's demo parts (the card around the chart, the Type dropdown and the sample year).

${COMMIT_BARS_SHARED_BUILD}

${COMMIT_BARS_DATA}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
import { CommitBars } from "@/components/ui/commit-bars";

// From my brief. Leave out any prop that stays at its default.
export function MyYear({ days }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <CommitBars
        days={days}
        defaultView="3d"
        accent="var(--primary)" // my variable
        facts={["peak", "streak"]}
        profile={{ label: "GitHub", href: "https://github.com/you" }}
      />
    </section>
  );
}
\`\`\`

- Read the colors from my theme (CSS variables, or the variables behind my Tailwind or shadcn theme). Never write a hex code for them.
- If a color variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- \`accent\` has to stand out from \`color\`. If my brand color is close to my text color, tell me and suggest another one of my variables.
- It is as wide as its parent and looks best at 700px or more. The open card may reach a little past the chart, so don't put it in a box with \`overflow: hidden\`.
- If the numbers are contributions and not only commits, set \`labels={{ commit: "contribution", commits: "contributions" }}\`.

${COMMIT_BARS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My numbers, my colors and the rows I picked show. Compare one day with the source of the numbers.
- The first time it is seen the bars grow from left to right. The switch, if I kept it, moves the same bars from 3D to flat to one bar a week.
- A click on a bar opens the card out of that bar, in my accent color. In 3D, dragging turns the chart all the way round and no bar shows through another one.
- With the keyboard: Tab shows a ring round the chart, the arrow keys walk through the days, Enter opens the card, Escape closes it.
- It looks right in light and dark mode (check both), and the open bar stands out in each.
- On a phone, a tap opens a day, the slider moves through the year, and swiping up or down scrolls the page.
- With \`prefers-reduced-motion: reduce\`, the views change without the camera move.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where the numbers come from, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/commit-bars.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
