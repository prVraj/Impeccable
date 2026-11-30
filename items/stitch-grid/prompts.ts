/* ---------- Stitch Grid ----------
 * Install: adds the exact background; asks only which section it goes behind.
 * Blend: asks three short questions, then fits it through the component's own props. */

const STITCH_GRID_ONE_LINE = `A still background of faint squares drawn with thin dashed lines, like stitches. By default it is clear at the top and fades away toward the bottom; it can also cover the whole section or screen evenly. It sits behind the content and never catches a click.`;

const STITCH_GRID_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/stitch-grid.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the grid is two CSS backgrounds cut into dashes with a CSS mask, plus a few lines that keep it centred.
- JavaScript project? Name the file \`stitch-grid.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/stitch-grid.tsx\`
- Keep these exports and their names: \`StitchGrid\`, \`StitchGridProps\`, \`StitchGridType\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`LINE_W\`, \`LINE_A\`, \`SIZE\`, \`DASH\`, \`FADE\` and the \`CSS\` block. They are the design.
- Nothing moves, so there is no reduced-motion fallback to add. Keep the grid out of the way: \`pointer-events: none\`, \`user-select: none\` and \`aria-hidden\` on its layer. It must never catch a click, a text selection or a screen reader.`;

const STITCH_GRID_HOW = `## How the grid is drawn

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The layer.** The box is \`position: relative\` with \`isolation: isolate\`. The grid sits in one layer at \`z-index: -1\` inside it, so everything passed as children always paints above the grid, and the box's own background color paints below it. The layer has \`pointer-events: none\`, so clicks and selection go straight to the content.
2. **The lines.** Two CSS backgrounds on the layer's \`::before\` and \`::after\`: one draws a 1px vertical line every \`size\` px (72), the other a 1px horizontal line. Each is cut into dashes by a mask that repeats \`dash\` px on, \`dash\` px off (3 and 3). The lines are the text color (or \`color\`) mixed down to 12%, so they follow light and dark mode on their own.
3. **Whole dashes.** \`size\` is rounded to a whole number of dash-and-space pairs, and the masks sit exactly on the lines, so every square looks the same and a dash starts at every corner.
4. **Centred and sharp.** A small \`ResizeObserver\` measures the box and moves the grid so it is centred on whole pixels. Both sides match, and no line lands between two pixels and turns blurry.
5. **Fade.** With \`type="fade"\` (the default) the whole layer gets one more mask: fully clear at the top, about half at 35%, faint at 65% and gone by 90% of the height. With \`type="full"\` there is no fade.`;

const STITCH_GRID_CHECK_BASE = `- It type-checks and the page renders with no console errors.`;

export function installPrompt(tsSource: string) {
  return `# Stitch Grid

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${STITCH_GRID_ONE_LINE}

## Before you build: one question

Look through this project first: its landing and hero sections, its sign-up and pricing sections, its root layout and which sections have plain, empty backgrounds. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 sections it fits best behind (for example the hero, or the sign-up section), or the whole page. For a section, keep its content and wrap it in the grid. For the whole page, it goes once in the root layout, fixed to the screen.
  *Why: the grid is faint and fades out, so it suits a calm section with a short headline and room around it, not a busy one full of cards and images.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The faint 72px squares, the thin 3px dashes, the 12% line color and the fade from the top are the design. Keep them exactly as in the source, with the default props (\`type="fade"\`). If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it wraps an existing section, keep that section's content, spacing and background color. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the "Animations that blend right into your project." headline, its Browse components pill, the Fade and Full cards, or the smaller squares used on the home screen.

${STITCH_GRID_SHARED_BUILD}

## Use it

\`\`\`tsx
import { StitchGrid } from "@/components/ui/stitch-grid";

// Behind one section: wrap its content and give it a size.
export function Hero() {
  return (
    <StitchGrid className="flex min-h-[560px] flex-col items-center justify-center gap-6 px-6">
      <h1>Animations that blend right in</h1>
      <a href="/components">Browse components</a>
    </StitchGrid>
  );
}

// Behind the whole page: once in the root layout, empty, fixed to the screen.
<StitchGrid className="fixed inset-0 -z-10" />
\`\`\`

- It is a \`<div>\` and takes every div prop. \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The grid has none.
- Everything inside it sits above the grid and works as normal. Keep the section's own tag and landmarks (\`<section>\`, \`<main>\`) inside it, or wrap the grid inside the section.

${STITCH_GRID_HOW}

## Check

${STITCH_GRID_CHECK_BASE}
- Faint squares about 72px wide, drawn with short dashes, sit behind the content, centred so both sides match. They are clearest at the top and gone near the bottom. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both): dark dashes on a light page, light ones on a dark page, always quieter than the text.
- On a phone the grid shows the same way, the lines stay sharp, the page scrolls normally, and there is no sideways scroll.
- Nothing moves, so \`prefers-reduced-motion: reduce\` looks the same.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/stitch-grid.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Stitch Grid, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${STITCH_GRID_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its landing and hero sections, its sign-up and pricing sections, its root layout, how busy each section is, its theme colors (CSS variables, Tailwind theme, shadcn theme), any grids or patterns it already uses (and their spacing), and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 sections it fits best behind (the hero, the sign-up section, an empty state), or the whole page, fixed to the screen.
      *Why: the grid is faint, so it suits a calm section with a short headline and room around it.*
   2. **Fade or full, and how big are the squares?** Fade from the top (\`type="fade"\`, suggested for a hero) or even all over (\`"full"\`, suggested for a whole page); and squares of 48px (dense), 72px (suggested) or 96px (airy). If my project already uses a spacing grid, suggest a size that matches it.
      *Why: fade keeps the bottom of the section clean and pulls the eye to the top; the square size decides whether it reads as fine paper or a loose blueprint.*
   3. **The color?** Keep the default (the text color, drawn at 12%), or name which of my existing color variables you'd use instead (for example my muted foreground for a softer look, or my brand color for a tinted grid).
      *Why: the grid covers the whole section, so its color sets the mood of everything on top of it.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 4 lines: the place, the type and square size, the color, and "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: which section it wraps (keeping that section's content and background), or the whole page with \`className="fixed inset-0 -z-10"\`.
- Fade or full: \`type\`.
- The square size: \`size\`.
- The color: \`color\`, as one of my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The 1px lines cut into 3px dashes, the 12% strength, the centred, sharp grid and the shape of the fade stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the "Animations that blend right into your project." headline, its Browse components pill, the Fade and Full cards, or the smaller squares used on the home screen).

${STITCH_GRID_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
import { StitchGrid } from "@/components/ui/stitch-grid";

// From my brief. Leave out any prop that stays at its default.
export function Hero() {
  return (
    <StitchGrid
      type="full"
      size={48}
      color="var(--muted-foreground)" // my theme's variable, not hex
      className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6"
    >
      <h1>Animations that blend right in</h1>
      <a href="/components">Browse components</a>
    </StitchGrid>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--muted-foreground))\`.
- Pass a full color: the lines are drawn at 12% of \`color\` on their own. Check it against my light and dark backgrounds: the grid should be barely there and always quieter than the text on top.
- \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The grid has none. Everything inside it sits above it.

${STITCH_GRID_HOW}

## Check

${STITCH_GRID_CHECK_BASE}
- Faint dashed squares in my size and color sit behind the content, centred so both sides match, fading from the top if I chose fade or even all over if I chose full. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both), with the grid barely there and quieter than the text in each.
- On a phone the grid shows the same way, the lines stay sharp, the page scrolls normally, and there is no sideways scroll.
- Nothing moves, so \`prefers-reduced-motion: reduce\` looks the same.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/stitch-grid.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
