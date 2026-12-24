/* ---------- Diamond loader ----------
 * Install: adds the exact loader; asks only where it goes and what it tracks.
 * Blend: asks three short questions, then fits it through the component's own props. */

const DIAMOND_ONE_LINE = `A slim progress bar that fills from the left with a checkerboard in coral and red. Every tile arrives as a tiny diamond, then turns and grows into its square, and light drifts slowly across the finished ones. What is loading sits above the bar in small capitals, and the percentage sits inside it at the right, where the fill fades back softly so the number stays easy to read. At 100 a soft light crosses the bar once and the fill settles into its deeper color.`;

const DIAMOND_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/diamond-loader.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the bar and the text are plain CSS, and the fill is drawn on one canvas inside the bar.
- JavaScript project? Name the file \`diamond-loader.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/diamond-loader.tsx\`
- Keep these exports and their names: \`DiamondLoader\`, \`DiamondLoaderProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`PALETTE\`, \`EDGE\`, \`SETTLE_MS\`, \`MAX_SPEED\`, \`MIN_SPEED\`, \`FINISH_MS\`, \`SWEEP_MS\`, \`QUIET\`, the \`RUN\` list, \`REST_MS\`, \`OUT_MS\`, \`IN_MS\` and the \`STYLE\` block, and the numbers inside \`drawDiamond\`. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the bar still fills, but it jumps to the value and no light drifts across the tiles. When the tab is hidden or the bar is scrolled out of view, drawing stops and picks up where it left off. A theme switch redraws it in the new colors. It is a \`role="progressbar"\` named after its label, with \`aria-valuenow\` when it has a value and without it while it loops (the progress is not real then).`;

const DIAMOND_HOW = `## How the loader works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The bar.** 40px tall by default (\`height\`), as wide as its parent, with 8px corners, a thin outline and a very faint tint of the fill's color, so the empty part already belongs to it. The label above it and the number inside it are normal HTML.
2. **The edge.** The middle of the edge sits at the real progress, so half full means 50%. It is a few loose tiles wide (\`EDGE\`). Only at the two ends it tucks out of view, so 0 is empty and 100 is full.
3. **The tiles.** A checkerboard, five rows tall. Each tile starts as a tiny turned diamond and grows into its square as the edge passes, a little before or after its neighbors.
4. **The light.** Every tile keeps its own shade, and light drifts across them slowly on a diagonal.
5. **The quiet place.** After the fill is drawn, most of it is rubbed out in a soft shape around the number. That is what keeps it readable, so keep it.
6. **Light and dark.** The code reads the text color around the loader. On a dark page the fill goes from a deep shade to a bright one; on a light page it goes from a pale shade to the full color, so the dark number stays readable.
7. **Filling.** With a \`value\`, the fill glides to it with a soft ease, never faster than half the bar a second. A lower value jumps straight there; it never runs backwards. Without a value it loops through a fixed run (\`RUN\`, over \`duration\`, 8 seconds): calm pushes with short rests, like real work.
8. **The finish.** At 100 \`onComplete\` runs once, a soft light crosses the fill in 1.1 seconds, and over 0.9 seconds it settles into its deeper color. When looping, the full bar rests 2.2 seconds, the fill fades out in 0.24 seconds and the next one fades in over 0.64 seconds. Things come in slow and calm and leave quickly, on purpose.
9. **Drawing.** One requestAnimationFrame loop runs only while the bar is on screen and the tab is visible, and all motion runs on elapsed time, so it feels the same on slow phones and fast screens. Colors are read through the page, so CSS variables work.`;

export function installPrompt(tsSource: string) {
  return `# Diamond loader

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${DIAMOND_ONE_LINE}

## Before you build: one question

Look through this project first: its uploads, syncs, imports, exports, build or deploy steps, setup or onboarding screens, and any spinner or progress bar it already shows while people wait. Then ask me this in one message and wait for my answer:

- **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (for example a file upload with real progress, an import screen, or a build step). For each one, say what the label would say, and whether you would pass its real progress as \`value\` (0 to 100) or leave \`value\` out so it loops because the wait can't be measured.
  *Why: the edge sits at the real percentage, so it means the most when the number is true; a looping bar only suits waits you can't measure.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The way the fill is drawn and its edge moves, the label above the bar, the percentage inside it with the quiet place around it, and the light that crosses the bar at 100, with their timing, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing spinner or progress bar there, keep that spot's logic and remove only the old indicator. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the box behind the loader, its words and the home page's TV.

${DIAMOND_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { DiamondLoader } from "@/components/ui/diamond-loader";

// Real progress: pass a number from 0 to 100.
export function SetupProgress({ percent }: { percent: number }) {
  return <DiamondLoader value={percent} label="Setting up your space" className="max-w-md" />;
}

// A wait you can't measure: leave value out and it loops.
export function Waiting() {
  return <DiamondLoader label="Almost there" className="max-w-md" />;
}
\`\`\`

- It fills the width it is given, so set a max width with \`className\` (about 320 to 640px reads best). It needs a parent with a width.
- Keep the label to a few words, so it isn't cut on a phone.
- Show it only while the wait lasts, and leave it on screen for about a second at 100 so people see the finish. \`onComplete\` runs when it reaches 100, if you want to move on.

${DIAMOND_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The label sits above a slim bar that fills from the left; tiles at the edge arrive as small diamonds and turn into squares, and the percentage inside the bar matches where the edge is. The number stays easy to read as the fill passes behind it. At 100 a soft light crosses the bar once and the color settles.
- It looks right in light and dark mode (check both): a dark number on a pale fill in light, a white number on a deep one in dark.
- On a phone (375px wide) it fits with no sideways scroll and stays smooth.
- With \`prefers-reduced-motion: reduce\`, the bar still fills, but no light drifts across the tiles.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed and what it tracks, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/diamond-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Diamond loader, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${DIAMOND_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its uploads, syncs, imports, exports, build or deploy steps, setup or onboarding screens, any spinner or progress bar it already shows, the tone of its copy, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (a file upload with real progress, an import screen, a build step). For each, say whether you would pass its real progress as \`value\`, or leave it out so it loops.
      *Why: the edge sits at the real percentage, so it means the most when the number is true.*
   2. **The words?** Suggest two or three short labels in my product's voice (for example "Setting up your space"), and say whether to keep the percentage inside the bar.
      *Why: they are the only words on it, and they tell people what is happening right now.*
   3. **The color and the size?** Keep its own color, or use one color from my theme and name the variable. Then slim at 32px tall, default at 40px (suggested), or large at 64px, and how wide (a max width between 320 and 640px).
      *Why: the bar takes its tint, its deep shade and its bright edge from that one color, and the details grow with the height.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place and what it tracks, the words, the color and size), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and what it tracks: where it is rendered, and \`value\` wired to my real progress (or left out to loop). \`onComplete\` if that spot needs to move on at 100.
- The words: \`label\` and \`showValue\`.
- The color and the size: \`color\`, as my theme's CSS variable, \`height\`, and the max width through \`className\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- How the fill is drawn and moves, the width of its edge, the label above and the percentage inside with the quiet place around it, and the light that crosses the bar at 100, with their timing. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the box behind the loader, its words and the home page's TV).

${DIAMOND_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { DiamondLoader } from "@/components/ui/diamond-loader";

// From my brief. Leave out any prop that stays at its default.
export function SetupProgress({ percent }: { percent: number }) {
  return (
    <DiamondLoader
      value={percent}               // or leave it out to loop
      label="Setting up your space"
      color="var(--primary)"        // my theme's variable, not hex
      height={40}
      className="max-w-md"
      onComplete={() => setStep("done")}
    />
  );
}
\`\`\`

- Read the color from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- Very pale and very dark colors are moved toward the middle by the code, so the number stays readable. A color with some life in it glows best.
- Keep the label to a few words, so it isn't cut on a phone.
- If it replaces an existing spinner or progress bar, keep that spot's logic and remove only the old indicator.

${DIAMOND_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My label sits above a slim bar that fills from the left in my color; tiles at the edge arrive as small diamonds and turn into squares, and the percentage inside the bar matches where the edge is. The number stays easy to read as the fill passes behind it. At 100 a soft light crosses the bar once and the color settles.
- It looks right in light and dark mode (check both): a dark number on a pale fill in light, a white number on a deep one in dark.
- On a phone (375px wide) it fits with no sideways scroll and stays smooth.
- With \`prefers-reduced-motion: reduce\`, the bar still fills, but no light drifts across the tiles.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/diamond-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
