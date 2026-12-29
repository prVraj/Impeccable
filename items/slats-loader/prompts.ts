/* ---------- Slats loader ----------
 * Install: adds the exact loader; asks only where it goes and what it tracks.
 * Blend: asks three short questions, then fits it through the component's own props. */

const SLATS_ONE_LINE = `A progress bar cut into slanted slats that light up one by one from the left, from deep orange to pale yellow at the front. The slat being worked on glows dimly until its share is done, and breathes while the bar waits. What is loading sits above the bar at the left, the percentage at the right. At 100 a wave of light crosses the bar and turns every slat green behind it.`;

const SLATS_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/slats-loader.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the text and the glow are plain CSS, and the slats are drawn on one canvas.
- JavaScript project? Name the file \`slats-loader.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/slats-loader.tsx\`
- Keep these exports and their names: \`SlatsLoader\`, \`SlatsLoaderProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`FILL\`, \`DONE\`, \`PITCH\`, \`SLAT\`, \`SLANT\`, \`LIGHT_MS\`, \`HEAT_MS\`, \`GLINT_MS\`, \`SETTLE_MS\`, \`MAX_SPEED\`, \`MIN_SPEED\`, \`WAVE_MS\`, the \`RUN\` list, \`REST_MS\`, \`OUT_MS\` and the \`STYLE\` block, and the numbers inside \`draw\` and \`step\`. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the bar still fills, but it jumps to the value, nothing breathes or glints, and at 100 it turns green at once. When the tab is hidden or the bar is scrolled out of view, drawing stops and picks up where it left off. A theme switch redraws it in the new colors. It is a \`role="progressbar"\` named after its label, with \`aria-valuenow\` when it has a value and without it while it loops (the progress is not real then).`;

const SLATS_HOW = `## How the loader works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The bar.** 44px tall by default (\`height\`), as wide as its parent. It has no box or outline: the slats themselves are the bar, and their outer corners are rounded. The label and the number above it are normal HTML.
2. **The slats.** One every 15px or so at the default height, 70% slat and 30% gap, leaning right (\`SLANT\`). Their width stretches a touch so a whole number of them always fills the bar edge to edge. Unlit slats are a faint tint of the text color around them, so they fit any page.
3. **The front.** Each slat stands for its own share of the progress. The one being worked on glows dimly, gets brighter as its share fills, and flashes softly when it is done. That is how you see progress between two slats.
4. **The colors.** Three steps, from a deep start through the middle color to a pale front. They always stretch to where the fill is now, so the front is the palest slat at 30% and at 90%. The gaps between lit slats get a faint wash of the same color, and a soft glow sits behind the lit part.
5. **Waiting.** When the fill stops, the front slat breathes slowly and every 3 seconds a soft glint runs through the lit slats. That says "still working" without faking progress.
6. **Light and dark.** The code reads the text color around the loader. On a light page the colors are deeper, so the pale front still stands out from the page.
7. **Filling.** With a \`value\`, the fill glides to it with a soft ease, never faster than half the bar a second. A lower value jumps straight there; it never runs backwards. Without a value it loops through a fixed run (\`RUN\`, over \`duration\`, 8 seconds): calm pushes with waits between them, like real work.
8. **The finish.** At 100 \`onComplete\` runs once, and a wave of light crosses the bar in 1.3 seconds and turns each slat green as it passes. When looping, the full bar rests 3 seconds, the light leaves in 0.24 seconds and the next fill starts. Things come in slow and calm and leave quickly, on purpose.
9. **Drawing.** One requestAnimationFrame loop runs only while the bar is on screen and the tab is visible, and all motion runs on elapsed time, so it feels the same on slow phones and fast screens. Colors are read through the page, so CSS variables work.`;

export function installPrompt(tsSource: string) {
  return `# Slats loader

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${SLATS_ONE_LINE}

## Before you build: one question

Look through this project first: its uploads, syncs, imports, exports, build or deploy steps, setup or onboarding screens, and any spinner or progress bar it already shows while people wait. Then ask me this in one message and wait for my answer:

- **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (for example a file upload with real progress, an import screen, or a build step). For each one, say what the label would say, and whether you would pass its real progress as \`value\` (0 to 100) or leave \`value\` out so it loops because the wait can't be measured.
  *Why: each slat is a real share of the work, so it means the most when the number is true; a looping bar only suits waits you can't measure.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The slanted slats, how they light up one by one, the dim front slat that breathes while it waits, the row above with the label and the percentage, and the wave that turns the bar green at 100, with their timing, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing spinner or progress bar there, keep that spot's logic and remove only the old indicator. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the box behind the loader, its words and the home page's TV.

${SLATS_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { SlatsLoader } from "@/components/ui/slats-loader";

// Real progress: pass a number from 0 to 100.
export function BuildProgress({ percent }: { percent: number }) {
  return <SlatsLoader value={percent} label="Building your site" className="max-w-md" />;
}

// A wait you can't measure: leave value out and it loops.
export function Waiting() {
  return <SlatsLoader label="Almost there" className="max-w-md" />;
}
\`\`\`

- It fills the width it is given, so set a max width with \`className\` (about 320 to 640px reads best). It needs a parent with a width.
- Keep the label to a few words, so it isn't cut on a phone.
- Show it only while the wait lasts, and leave it on screen for about two seconds at 100 so people see it turn green. \`onComplete\` runs when it reaches 100, if you want to move on.

${SLATS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The label and the percentage sit above a bar of slanted slats that fills from the left, slat by slat; the front slat is dimmer and breathes while the bar waits, and the percentage matches where the front is. At 100 a wave of light crosses the bar and turns it green.
- It looks right in light and dark mode (check both): unlit slats are faint but visible in both, and the front slat stands out from the page.
- On a phone (375px wide) it fits with no sideways scroll and stays smooth.
- With \`prefers-reduced-motion: reduce\`, the bar still fills and turns green, but nothing breathes, glints or sweeps.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed and what it tracks, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/slats-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Slats loader, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${SLATS_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its uploads, syncs, imports, exports, build or deploy steps, setup or onboarding screens, any spinner or progress bar it already shows, the tone of its copy, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (a file upload with real progress, an import screen, a build step). For each, say whether you would pass its real progress as \`value\`, or leave it out so it loops.
      *Why: each slat is a real share of the work, so it means the most when the number is true.*
   2. **The words?** Suggest two or three short labels in my product's voice (for example "Building your site"), and say whether to keep the percentage at the right.
      *Why: they are the only words on it, and they tell people what is happening right now.*
   3. **The colors and the size?** Keep its own orange that turns green, or use one color from my theme for the fill and, if I have one, my success color for the finish, and name the variables. Then slim at 28px tall, default at 44px (suggested), or large at 64px, and how wide (a max width between 320 and 640px).
      *Why: the deep start, the pale front and the glow are all mixed from that one color, and the slats grow with the height.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place and what it tracks, the words, the colors and size), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and what it tracks: where it is rendered, and \`value\` wired to my real progress (or left out to loop). \`onComplete\` if that spot needs to move on at 100.
- The words: \`label\` and \`showValue\`.
- The colors and the size: \`color\` and \`doneColor\`, as my theme's CSS variables, \`height\`, and the max width through \`className\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The slanted slats, how they light up one by one, the dim front slat that breathes while it waits, the row above with the label and the percentage, and the wave that turns the bar at 100, with their timing. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the box behind the loader, its words and the home page's TV).

${SLATS_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { SlatsLoader } from "@/components/ui/slats-loader";

// From my brief. Leave out any prop that stays at its default.
export function BuildProgress({ percent }: { percent: number }) {
  return (
    <SlatsLoader
      value={percent}               // or leave it out to loop
      label="Building your site"
      color="var(--primary)"        // my theme's variable, not hex
      doneColor="var(--success)"    // only if my theme has one
      height={44}
      className="max-w-md"
      onComplete={() => setStep("done")}
    />
  );
}
\`\`\`

- Read the color from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- Very pale and very dark colors are moved toward the middle by the code, so lit slats always stand out from unlit ones. A color with some life in it glows best. Pick a \`doneColor\` that is clearly different from \`color\`, or the finish is hard to see.
- Keep the label to a few words, so it isn't cut on a phone.
- If it replaces an existing spinner or progress bar, keep that spot's logic and remove only the old indicator.

${SLATS_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My label and the percentage sit above a bar of slanted slats that fills from the left in my color, slat by slat; the front slat is dimmer and breathes while the bar waits, and the percentage matches where the front is. At 100 a wave of light crosses the bar and turns it green, or the done color I picked.
- It looks right in light and dark mode (check both): unlit slats are faint but visible in both, and the front slat stands out from the page.
- On a phone (375px wide) it fits with no sideways scroll and stays smooth.
- With \`prefers-reduced-motion: reduce\`, the bar still fills and turns green, but nothing breathes, glints or sweeps.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/slats-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
