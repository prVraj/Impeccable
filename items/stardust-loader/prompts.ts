/* ---------- Stardust loader ----------
 * Install: adds the exact loader; asks only where it goes and what it tracks.
 * Blend: asks four short questions, then fits it through the component's own props. */

const SD_ONE_LINE = `A progress bar that changes color as it fills. It starts a cool sky blue with a white handle riding its head, turns a deeper blue past the middle, picks up slow diagonal bands of light and its first few faint stars near the end, and leans into violet. At 100 the handle melts into the end of the bar, the bar deepens to a night violet and fills with tiny stars that pop in from the end back to the start and keep twinkling. Above the bar sit a stage name that changes as it fills and the percentage.`;

const SD_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/stardust-loader.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the track, the handle and the text are plain CSS, and the fill, its light bands and the stars are drawn on one canvas inside the track.
- JavaScript project? Name the file \`stardust-loader.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/stardust-loader.tsx\`
- Keep these exports and their names: \`StardustLoader\`, \`StardustLoaderProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`DEFAULT_COLORS\`, \`DEFAULT_STAGES\`, \`SETTLE_MS\`, \`MAX_SPEED\`, \`MIN_SPEED\`, \`SHEEN_FROM\`, \`SHEEN_FULL\`, \`SHEEN\`, \`EARLY_FROM\`, \`EARLY_STARS\`, \`STARS_PER_100PX\`, \`KNOB_OUT_MS\`, \`DEEPEN_MS\`, \`POP_MS\`, \`SWEEP_MS\`, \`GLINT_MS\`, \`DRIFT\`, the \`RUN\` list, \`REST_MS\`, \`OUT_MS\`, \`IN_MS\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the colors still change and the stars still show at 100, but nothing slides, drifts or twinkles and the fill jumps to the value. When the tab is hidden or the bar is scrolled out of view, drawing stops and picks up where it left off. A theme switch redraws it in the new colors. It is a \`role="progressbar"\` with \`aria-valuenow\` when it has a value, and has no \`aria-valuenow\` while it loops (the progress is not real then).`;

const SD_HOW = `## How the loader works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The bar.** A pill (22px tall by default, \`height\`) in a 9% tint of the text color, with a white round handle 8px taller than the bar riding the head of the fill. Above it, one row: the stage name on the left and the percentage on the right.
2. **The color journey.** \`colors\` is a list from start to finish (default sky blue, blue, violet, night violet). While it fills, the bar travels through every color but the last: the color holds its first shade early on and moves faster near the end; the head of the fill takes the color at the current progress, and the tail the color at a little over half of it, so past the middle the bar runs from the earlier color at its start to the later one at the handle. A soft light on its top and a faint shade at its bottom make it read as a lit tube.
3. **Building up.** From 55% slow diagonal bands of white light fade in and drift through the fill (fully there by 85%, at 9%). From 72% the first faint stars appear one by one behind the handle, seven at most, twinkling.
4. **Filling.** With a \`value\`, the fill glides to it with a soft ease, never faster than 55% of the bar a second and never slower than 8%, so it lands instead of creeping. A lower value jumps straight there; the bar never drains backwards. Without a value, it loops through a fixed run (\`RUN\`, over \`duration\`, 7 seconds): calm pushes with short rests, like real work.
5. **The finish.** At 100 \`onComplete\` runs once. The handle shrinks and fades into the end of the bar in 0.24 seconds (\`KNOB_OUT_MS\`), the fill takes the whole bar, the light bands and early stars fade away, a soft light runs back along the bar (0.7 seconds) and the whole bar deepens over 0.76 seconds (\`DEEPEN_MS\`) to the last color at its start and a lighter shade of the one before it at its end.
6. **The stars.** About 11 stars per 100px of bar, in a fixed scatter, pop in from the end of the bar back to its start over about half a second, each with a small overshoot. About one in six is a four pointed spark; the rest are tiny glowing dots. They twinkle at their own pace and drift slowly back along the bar while it rests at 100.
7. **The stage names.** All names but the last share 0 to 99 evenly; each new one fades up softly from a blur. The last shows only at 100, painted in the finish colors with a slow shine running through it.
8. **Looping.** The starry bar rests 3.2 seconds, fades out in 0.22 seconds, starts again from 0 and fades in over 0.62 seconds. Things come in slow and calm and leave quickly, on purpose.
9. **Drawing.** One requestAnimationFrame loop runs only while the bar is on screen and the tab is visible, and all motion runs on elapsed time, so it feels the same on slow phones and fast screens. Colors are read through the page, so CSS variables and light and dark mode both work.`;

export function installPrompt(tsSource: string) {
  return `# Stardust loader

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${SD_ONE_LINE}

## Before you build: one question

Look through this project first: its uploads, exports, imports, build or deploy steps, setup or onboarding screens, and any spinner or progress bar it already shows while people wait. Then ask me this in one message and wait for my answer:

- **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (for example a file upload with real progress, an export or build screen, or a first-run setup screen). For each one, say whether you would pass its real progress as \`value\` (0 to 100), or leave \`value\` out so it loops because the wait can't be measured.
  *Why: the color journey and the stars at 100 mean the most when they land on the real finish; a looping bar only suits waits you can't measure.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The color journey from sky blue to violet, the white handle, the light bands and first stars near the end, the handle melting away at 100, the bar deepening to night violet and the stars popping in and twinkling, with their timing, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing spinner or progress bar there, keep that spot's logic and remove only the old indicator. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the dotted card behind the loader, its stage names and the home page's TV.

${SD_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { StardustLoader } from "@/components/ui/stardust-loader";

// Real progress: pass a number from 0 to 100.
export function ExportProgress({ percent }: { percent: number }) {
  return <StardustLoader value={percent} className="max-w-sm" />;
}

// A wait you can't measure: leave value out and it loops.
export function Building() {
  return <StardustLoader className="max-w-sm" />;
}
\`\`\`

- It fills the width it is given, so set a max width with \`className\` (about 280 to 480px reads best). It is 30px tall plus the row above it.
- Show it only while the wait lasts, and leave it on screen for a moment at 100 so people see the stars. \`onComplete\` runs when it reaches 100, if you want to move on.

${SD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- A pill bar with a white handle, a stage name and the percentage above it. As it fills, the color moves from sky blue through blue toward violet, light bands drift through it after the middle and a few faint stars appear near the end. At 100 the handle melts into the end, the bar deepens to night violet, stars pop in from the end back to the start and keep twinkling, and the last stage name shows in the finish colors.
- It looks right in light and dark mode (check both): the empty track, the handle and the text all show.
- On a phone (375px wide) it fits with no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the colors still change and the stars show at 100, but nothing slides, drifts or twinkles.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed and what it tracks, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/stardust-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Stardust loader, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${SD_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its uploads, exports, imports, build or deploy steps, setup or onboarding screens, any spinner or progress bar it already shows, the tone of its copy, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and what does it track?** Suggest the 1–3 spots it fits best from my code (a file upload with real progress, an export or build screen, a first-run setup screen). For each, say whether you would pass its real progress as \`value\`, or leave it out so it loops.
      *Why: the color journey and the stars mean the most when they land on the real finish.*
   2. **The stage names?** Suggest 3 to 6 short names in my product's voice that name the real steps of this wait, the last one for 100 (for example "Collecting", "Rendering", "Packing", "Ready"), keep the defaults, or hide them. Say whether to keep the percentage.
      *Why: they are the only words, and they tell people what is happening right now.*
   3. **The color journey?** Keep the default sky blue to night violet (suggested if my brand is blue or violet), or build 3 to 6 colors from my theme: start with a light, cool shade, move toward my primary color and end on its deepest shade, which the bar turns at 100. Name the variables you'd use.
      *Why: the bar travels through every color while it fills, so the order is the whole story; the last color is the finish people remember.*
   4. **The size?** Slim at 14px, default at 22px (suggested), or large at 32px, and how wide (a max width between 280 and 480px).
      *Why: the stars and the light bands scale with the bar; slim fits inside cards and dialogs, large suits a full screen wait.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place and what it tracks, the stage names, the colors, the size), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and what it tracks: where it is rendered, and \`value\` wired to my real progress (or left out to loop). \`onComplete\` if that spot needs to move on at 100.
- The words: \`stages\` (or \`null\` to hide them) and \`showValue\`.
- The color journey: \`colors\`, as my theme's CSS variables.
- The size: \`height\`, and the max width through \`className\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The handle, the way the head leads the color and the tail follows, the light bands and first stars near the end, the handle melting away at 100, the bar deepening, the stars popping in from the end and twinkling, with their timing. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the dotted card behind the loader, its stage names and the home page's TV).

${SD_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { StardustLoader } from "@/components/ui/stardust-loader";

// From my brief. Leave out any prop that stays at its default.
export function ExportProgress({ percent }: { percent: number }) {
  return (
    <StardustLoader
      value={percent}                                                       // or leave it out to loop
      stages={["Collecting", "Rendering", "Packing", "Ready"]}               // my names, the last one at 100
      colors={["var(--sky)", "var(--primary)", "var(--primary-deep)"]}      // my theme's variables, not hex
      height={22}
      className="max-w-sm"
      onComplete={() => setStep("done")}
    />
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- Keep the journey moving from light and cool to deep; the stars are white, so the last color must be deep enough for them to show.
- Keep each stage name short, one to three words, so the row stays on one line on a phone.
- If it replaces an existing spinner or progress bar, keep that spot's logic and remove only the old indicator.

${SD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- A pill bar with a white handle and my stage names above it. As it fills, the color moves through my journey, light bands drift through it after the middle and a few faint stars appear near the end. At 100 the handle melts into the end, the bar deepens to my last color, stars pop in from the end back to the start and keep twinkling, and my last stage name shows in the finish colors.
- It looks right in light and dark mode (check both): the empty track, the handle and the text all show.
- On a phone (375px wide) it fits with no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the colors still change and the stars show at 100, but nothing slides, drifts or twinkles.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/stardust-loader.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
