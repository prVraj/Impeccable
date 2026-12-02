/* ---------- Meteor Stripes ----------
 * Install: adds the exact background; asks only which section it goes behind.
 * Blend: asks three short questions, then fits it through the component's own props. */

const METEOR_STRIPES_ONE_LINE = `A very faint background of thin diagonal stripes. Meteor showers run on them: for 10 seconds, 3 to 5 tiny shooting stars are on screen at once, coming in one by one, each on its own stripe and spread across the box, sliding along that exact stripe with a short fading tail for about 3 seconds; then the stripes rest, empty, for 2 seconds. It sits behind the content and never catches a click.`;

const METEOR_STRIPES_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/meteor-stripes.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the stripes and stars are drawn on two plain canvases, and the rest is a few lines of CSS.
- JavaScript project? Name the file \`meteor-stripes.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/meteor-stripes.tsx\`
- Keep these exports and their names: \`MeteorStripes\`, \`MeteorStripesProps\`, \`MeteorStripesDirection\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`LINE_W\`, \`LINE_A\`, \`STAR_A\`, \`HEAD_R\`, \`GLOW_R\`, \`GLOW_A\`, \`TAIL_MIN\`, \`TAIL_MAX\`, \`DUR_MIN\`, \`DUR_MAX\`, \`RUN_MIN\`, \`RUN_MAX\`, \`EASE\`, \`FADE_IN\`, \`FADE_OUT\`, \`SHOWER_MS\`, \`REST_MS\`, \`COUNT_MIN\`, \`COUNT_MAX\`, \`STAGGER_MIN\`, \`STAGGER_MAX\`, \`LEAVE_S\`, \`PICKS\`, \`MAX_STARS\`, \`MAX_PIXELS\` and the \`CSS\` block. They are the design.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` only the stripes show, no stars. Off screen and in a background tab nothing runs.
- Keep the stripes out of the way: \`pointer-events: none\`, \`user-select: none\` and \`aria-hidden\` on their layer. They must never catch a click, a text selection or a screen reader.`;

const METEOR_STRIPES_HOW = `## How the stars move

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The stripes.** Thin 1px lines at 45 degrees, running from the bottom left to the top right, one every \`gap\` px (12) measured straight across them, centred in the box. They are drawn at 7% of \`color\` (the text color by default), so they are felt more than seen. They have no background of their own.
2. **The layer.** The box is \`position: relative\` with \`isolation: isolate\`. The two canvases sit in a layer at \`z-index: -1\` inside it, so everything passed as children always paints above the stripes, and the box's own background color paints below them. The layer has \`pointer-events: none\`, so clicks and selection go straight to the content.
3. **A star.** A star is picked at a random spot and snapped onto the nearest stripe, so it always sits exactly on a line. It is as thin as the stripe (1px), with a small round head (70% of \`color\`, a soft glow only 3.5px wide so it never spills onto the next stripe) and a tail 56 to 120px long that fades to nothing behind it. It runs along its stripe in the stripe's own direction: \`direction="down"\` falls from the top right to the bottom left, \`"up"\` rises the other way.
4. **Its run.** Each star is on screen for about 3 seconds (2.6 to 3.4) and runs 260 to 480px in that time, starting quick and slowing into the end of its run. Its tail grows out of the head as it starts; it lights up over the first 14% of the run and fades out over the last 35%.
5. **Showers.** Stars come in showers: 10 seconds (\`SHOWER_MS\`) of stars, then 2 seconds (\`REST_MS\`) with the stripes empty, again and again. Each shower picks how many stars it keeps on screen at once, 3 to 5 at \`density\` 1 (never more than 12). The first star comes right away; after that they come in one by one, 450 to 900ms apart, whenever one is in its last 0.6 seconds (\`LEAVE_S\`) and fading. Only stars that will have faded before the 10 seconds are up are started, so the rest is really empty.
6. **Spread.** For each new star 16 spots are tried. A spot only counts if the star's whole run stays on screen and no other star is on that stripe; of those, the one farthest from the other stars wins, so the stars spread across the box instead of gathering on one side.
7. **Drawing.** The stripes are drawn once, and again only on resize, zoom or a theme change. Each frame only the small boxes around the stars are cleared and redrawn. All timing runs on elapsed time, so it moves the same on slow phones and fast screens. The canvases are at most 2x the screen's pixel ratio, and the color is read from the page again when the theme changes, so it follows light and dark mode.`;

export function installPrompt(tsSource: string) {
  return `# Meteor Stripes

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${METEOR_STRIPES_ONE_LINE}

## Before you build: one question

Look through this project first: its landing and hero sections, its sign-up and pricing sections, its root layout and which sections have plain, empty backgrounds. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 sections it fits best behind (for example the hero, or the sign-up section), or the whole page. For a section, keep its content and wrap it in the stripes. For the whole page, it goes once in the root layout, fixed to the screen. I can pick one or name another.
  *Why: the stripes are faint and the stars are small, so they suit a calm section with a short headline and room around it, not a busy one full of cards and images.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The faint 45 degree stripes, the tiny stars that run only along a stripe in its own direction, their short fading tails and the calm, random pace are the design. Keep them exactly as in the source, with the default props. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it wraps an existing section, keep that section's content, spacing and background color. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the "Animations that blend right into your project." headline, its Browse components pill, the Falling and Rising cards, or the busier stars used on the home screen.

${METEOR_STRIPES_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { MeteorStripes } from "@/components/ui/meteor-stripes";

// Behind one section: wrap its content and give it a size.
export function Hero() {
  return (
    <MeteorStripes className="flex min-h-[560px] flex-col items-center justify-center gap-6 px-6">
      <h1>Animations that blend right in</h1>
      <a href="/components">Browse components</a>
    </MeteorStripes>
  );
}

// Behind the whole page: once in the root layout, empty, fixed to the screen.
<MeteorStripes className="fixed inset-0 -z-10" />
\`\`\`

- It is a \`<div>\` and takes every div prop. \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The stripes have none.
- Everything inside it sits above the stripes and works as normal. Keep the section's own tag and landmarks (\`<section>\`, \`<main>\`) inside it, or wrap the stripes inside the section.
- For a whole page, keep it empty and fixed, so it stays one screen big however long the page is.

${METEOR_STRIPES_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest the stripes are thin, faint and diagonal (bottom left to top right), about 12px apart. Tiny stars with short tails run down the stripes from the top right toward the bottom left, each staying exactly on its stripe and fading about 3 seconds after it appeared. For 10 seconds 3 to 5 are on screen at once, coming in one by one, each on a different stripe and spread out (not bunched on one side); then the stripes are empty for 2 seconds, and it starts again. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both): dark stripes and stars on a light page, light ones on a dark page.
- On a phone the stripes and stars show the same way, the page scrolls normally, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, only the stripes show, with no stars.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/meteor-stripes.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Meteor Stripes, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${METEOR_STRIPES_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its landing and hero sections, its sign-up and pricing sections, its root layout, how busy each section is, its theme colors (CSS variables, Tailwind theme, shadcn theme), any stripes, grids or patterns it already uses, and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 sections it fits best behind (the hero, the sign-up section, an empty state), or the whole page, fixed to the screen.
      *Why: the stripes are faint and the stars are small, so they suit a calm section with a short headline and room around it.*
   2. **Which way, and how many stars?** Falling (\`direction="down"\`, suggested) or rising (\`"up"\`); and calm at \`density\` 0.6 (2 or 3 stars at once), default at 1 (3 to 5, suggested), or lively at 1.6 (5 to 8).
      *Why: falling reads like a night sky and suits most heroes; rising reads as lift and progress. More stars draw more of the eye away from the headline.*
   3. **The color?** Keep the default (the text color, with stripes at 7% and stars at 70%), or name which of my existing color variables you'd use instead (for example my muted foreground for a softer look, or my brand color for tinted stars).
      *Why: the stripes cover the whole section, so their color sets the mood of everything on top of it.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 4 lines: the place, the direction and amount of stars, the color, and "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: which section it wraps (keeping that section's content and background), or the whole page with \`className="fixed inset-0 -z-10"\`.
- Which way the stars run: \`direction\`.
- How many stars: \`density\`.
- The color: \`color\`, as one of my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The faint 45 degree stripes (\`gap\` 12), the stars that stay exactly on one stripe and run in its direction, their size, tails, speed, slowing and fade, and the calm random pace stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the "Animations that blend right into your project." headline, its Browse components pill, the Falling and Rising cards, or the busier stars used on the home screen).

${METEOR_STRIPES_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { MeteorStripes } from "@/components/ui/meteor-stripes";

// From my brief. Leave out any prop that stays at its default.
export function Hero() {
  return (
    <MeteorStripes
      direction="up"
      density={0.6}
      color="var(--muted-foreground)" // my theme's variable, not hex
      className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6"
    >
      <h1>Animations that blend right in</h1>
      <a href="/components">Browse components</a>
    </MeteorStripes>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--muted-foreground))\`.
- Pass a full color: the stripes are drawn at 7% of \`color\` and the stars at up to 70% on their own. Check it against my light and dark backgrounds: the stripes should be barely there and the stars clearly visible but never louder than the text on top. If my brand color is too loud for that, say so and suggest my muted foreground instead.
- \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The stripes have none. Everything inside it sits above them.

${METEOR_STRIPES_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The stripes are thin, faint and diagonal, in my color. Tiny stars with short tails run along the stripes in my direction, each staying exactly on its stripe for about 3 seconds, in showers of 10 seconds (my amount at once, spread out) with 2 empty seconds between. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both), with the stripes barely there and the stars quieter than the text in each.
- On a phone the stripes and stars show the same way, the page scrolls normally, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, only the stripes show, with no stars.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/meteor-stripes.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
