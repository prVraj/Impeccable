/* ---------- Burning Glass ----------
 * Install: adds the exact background; asks only which section it goes behind.
 * Blend: asks three short questions, then fits it through the component's own props. */

const BURNING_GLASS_ONE_LINE = `A wall of frosted glass tiles with a slow liquid fire floating behind it, in one 18 second loop that looks the same every time: a ring opens in the middle, stretches into a diagonal band, melts into liquid that spreads to every corner, then gathers back into the ring. Red at the edge, amber behind it, a pale glow where it has burnt through. Every tile is thick glass that bends and reflects the liquid. It sits behind the content and never catches a click.`;

const BURNING_GLASS_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/burning-glass.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the fire and the glass are drawn with plain WebGL on one canvas, and the rest is a few lines of CSS.
- JavaScript project? Name the file \`burning-glass.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/burning-glass.tsx\`
- Keep these exports and their names: \`BurningGlass\`, \`BurningGlassProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`FIRE_PX\`, \`LOOP\`, \`RING\`, \`SPREAD\`, \`GATHER\`, \`IGNITE\`, \`ORBIT\`, \`LENS\`, \`BEND\`, \`BEVEL\`, \`FROST\`, \`SHEEN\`, \`DARK_CORE\`, \`STILL_AT\`, \`MAX_PIXELS\`, \`DEFAULT_COLORS\`, the three shaders (\`VERT\`, \`FIRE\`, \`GLASS\`) and the \`CSS\` block. They are the design.
- Keep the fallbacks: the loop plays only while the box is on screen and the tab is open, so the opening plays when someone can see it, and nothing runs off screen. With \`prefers-reduced-motion: reduce\` it is one still, settled frame. If the graphics card drops the canvas, it comes back on its own. Without WebGL the box simply shows its own background.
- Keep the glass out of the way: \`pointer-events: none\`, \`user-select: none\` and \`aria-hidden\` on its layer. It must never catch a click, a text selection or a screen reader.`;

const BURNING_GLASS_HOW = `## How it burns

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The layer.** The box is \`position: relative\` with \`isolation: isolate\`. The canvas sits in a layer at \`z-index: -1\` inside it, so everything passed as children always paints above the glass, and the box's own background color paints below it. The layer has \`pointer-events: none\`, so clicks and selection go straight to the content.
2. **The loop.** The fire is one loop of 18 seconds (\`LOOP\`) that always looks the same. A ring holds in the middle, then stretches into a band along the diagonal (\`RING\`). The band melts into a slow liquid that spreads out from the middle to every corner (\`SPREAD\`). The liquid is soft warped noise that only drifts in a circle (\`ORBIT\`), so after one loop it is back where it began, and at the end it gathers back into the ring (\`GATHER\`), so the loop has no seam. The first time it comes on screen the ring opens from a point (\`IGNITE\`, eased, slow and calm).
3. **The fire.** It is drawn first, small (one point every 5px), into a hidden picture. Heat turns into color: a soft glow just outside the liquid, the edge color, the flame color behind it, then the pale glow deep inside. On a dark page the pale glow is dimmer and deep orange, so text on top still reads.
4. **The glass.** Then the wall is drawn over it at full sharpness: only whole tiles, centered in the box. The liquid reads as one piece behind the wall, never as squares. Each tile is thick glass: it magnifies the liquid only a little (\`LENS\`), bends in the liquid from just beyond its rim (\`BEND\`, \`BEVEL\`), frosts it (\`FROST\`), and its rim reflects the liquid close by (\`SHEEN\`). Light catches its top left corner, a little shade sits on its bottom right. The gaps show the liquid as it is, and it fades out just past the wall.
5. **Timing.** The clock only runs while the box is on screen and the tab is open, and all timing runs on elapsed time, so it feels the same on slow phones and fast screens. The canvas is at most 2x the screen's pixel ratio, and the theme is read from the page's text color again when it changes, so the glass follows light and dark mode.`;

export function installPrompt(tsSource: string) {
  return `# Burning Glass

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${BURNING_GLASS_ONE_LINE}

## Before you build: one question

Look through this project first: its landing and hero sections, its launch and sign-up sections, its root layout and which sections have plain, empty backgrounds. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 sections it fits best behind (for example the hero, or a launch section), or the whole page. For a section, keep its content and wrap it in the glass. For the whole page, it goes once in the root layout, fixed to the screen. I can pick one or name another.
  *Why: the fire is warm and always moving, so it suits a bold section with a short headline and room around it, not one full of cards, images or long text.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The frosted glass tiles, the 18 second loop (a ring that stretches, melts into liquid, and gathers back), and every tile bending and reflecting the liquid are the design. Keep them exactly as in the source, with the default props. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it wraps an existing section, keep that section's content, spacing and background color. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the "Let's make something for Humans once again." headline or its Browse components pill.

${BURNING_GLASS_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { BurningGlass } from "@/components/ui/burning-glass";

// Behind one section: wrap its content and give it a size.
export function Hero() {
  return (
    <BurningGlass className="flex min-h-[560px] flex-col items-center justify-center gap-6 px-6">
      <h1>Made for humans, once again</h1>
      <a href="/components">Browse components</a>
    </BurningGlass>
  );
}

// Behind the whole page: once in the root layout, empty, fixed to the screen.
<BurningGlass className="fixed inset-0 -z-10" />
\`\`\`

- It is a \`<div>\` and takes every div prop. \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The glass is see-through.
- Everything inside it sits above the glass and works as normal. Keep the section's own tag and landmarks (\`<section>\`, \`<main>\`) inside it, or wrap the glass inside the section.
- For a whole page, keep it empty and fixed, so it stays one screen big however long the page is.

${BURNING_GLASS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- When the section comes on screen, a ring of fire opens slowly in the middle behind the tiles, stretches along the diagonal, melts into liquid that spreads to every corner, then gathers back into the ring; the next loop looks the same. The liquid reads as one piece behind the wall: each tile bends it a little near its rim, frosts it and reflects it along its edge, with light on its top left corner. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both); on a dark page the burnt-through glow is a dim orange, not white.
- On a phone it shows the same wall with fewer tiles, and the page still scrolls normally, with no sideways scroll.
- With \`prefers-reduced-motion: reduce\` it is one still frame of the liquid. Scrolled off screen or in a hidden tab, nothing runs.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/burning-glass.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Burning Glass, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${BURNING_GLASS_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its landing and hero sections, its launch and sign-up sections, its root layout, how busy each section is, its theme colors (CSS variables, Tailwind theme, shadcn theme), any warm or fiery accents it already uses, and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 sections it fits best behind (the hero, a launch section, a sign-up section), or the whole page, fixed to the screen.
      *Why: the fire is warm and always moving, so it suits a bold section with a short headline and room around it.*
   2. **How much fire?** Calm at 0.35, default at 0.5 (suggested), or blazing at 0.7. Suggest the one that fits how much text sits on top.
      *Why: more liquid means more color behind the words; long text needs the calm one.*
   3. **The colors?** Keep the default fire (red edge, amber flame, pale cream glow), or name which of my existing color variables you'd use for the edge, the flame and the glow (for example my brand color as the edge, a lighter tint of it as the flame, and my lightest surface as the glow).
      *Why: the fire covers the whole section, so its colors set the mood of everything on top of it.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 4 lines: the place, the amount of fire, the colors, and "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: which section it wraps (keeping that section's content and background), or the whole page with \`className="fixed inset-0 -z-10"\`.
- The amount of fire: \`heat\`.
- The colors: \`colors\`, as three of my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The frosted glass tiles (\`tile\` 72, \`gap\` 6, \`radius\` 14), every tile bending and reflecting the liquid, and the 18 second loop (\`speed\` 1: a ring that stretches, melts into liquid and gathers back) stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the "Let's make something for Humans once again." headline or its Browse components pill).

${BURNING_GLASS_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { BurningGlass } from "@/components/ui/burning-glass";

// From my brief. Leave out any prop that stays at its default.
export function Hero() {
  return (
    <BurningGlass
      heat={0.35}
      colors={["var(--primary)", "var(--accent)", "var(--muted)"]} // my theme's variables, not hex
      className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6"
    >
      <h1>Made for humans, once again</h1>
      <a href="/components">Browse components</a>
    </BurningGlass>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- Keep the order: a strong, saturated edge color, a lighter and warmer flame color, and a very light glow color. If my palette has no light enough glow, say so and keep the default glow.
- Check it against my light and dark backgrounds: the text on top must stay easy to read in both. If it doesn't, lower \`heat\` before touching anything else.
- \`className\` and \`style\` go on the box: give it a size (or let it fill its parent) and, if you want one, a background color. The glass is see-through. Everything inside it sits above the glass.

${BURNING_GLASS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The fire has my amount and colors. When the section comes on screen, a ring opens slowly in the middle behind the tiles, stretches along the diagonal, melts into liquid that spreads to every corner, then gathers back into the ring; the next loop looks the same. Text on top can still be selected and every button and link on top still works.
- It looks right in light and dark mode (check both), with the text on top easy to read in each.
- On a phone it shows the same wall with fewer tiles, and the page still scrolls normally, with no sideways scroll.
- With \`prefers-reduced-motion: reduce\` it is one still frame of the liquid. Scrolled off screen or in a hidden tab, nothing runs.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/burning-glass.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
