/* ---------- Paper Roll Slider ----------
 * Install: adds the exact component; asks only where it goes and which two pictures it shows.
 * Blend: asks four short questions, then fits it through the component's own props. */

const PAPER_ROLL_SLIDER_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/paper-roll-slider.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the paper is drawn with WebGL 2 on one canvas and the rest is CSS.
- JavaScript project? Name the file \`paper-roll-slider.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/paper-roll-slider.tsx\`
- Keep these exports and their names: \`PaperRollSlider\`, \`PaperRollSliderProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the CSS block, the four shader texts and the tuning values at the top (\`CORE\`, \`FULL\`, \`LIP\`, \`HANG\`, \`CONE\`, \`VIEW\`, \`LEAD\`, \`TRAIL\`, \`GLIDE\`, \`SHOW\`, \`TWIST\`, \`SNAP\`, \`SNAP_REST\`, \`INTRO_PAST\`, \`INTRO_TURN_MS\`) exactly as written. They are the design.
- Keep the fallbacks: two normal \`<img>\` tags with alt text lie under the canvas, so the pictures show before the script runs; without WebGL 2, or when another domain doesn't let its pixels be read, it is a plain before and after slider with a drawn roll; a finger that scrolls up or down scrolls the page and never moves the roll; it is a real slider for the keyboard (arrow keys, Page Up, Page Down, Home, End) and screen readers; it draws only while something moves and it is on screen; with \`prefers-reduced-motion: reduce\` there is no intro and no springing.`;

const PAPER_ROLL_SLIDER_HOW = `## How the paper works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **Two layers.** The \`after\` picture lies at the bottom. On top is one sheet of paper with the \`before\` picture printed on it. Left of the roll the sheet lies flat and the picture on it is untouched: no bend, no change of color.
2. **The roll.** From the roll on, the sheet is wound round itself. It is a real spiral: every turn lies inside the one before, so the more paper is rolled up, the thicker the roll. Fully rolled it is 2.4 times as thick as the hole in its middle. The near end is about a third thicker than the far end, and you look a little into it, so the turns can be counted.
3. **The back.** The outside of the roll is the back of the paper: the \`paper\` color with a little fiber, and the print showing through at 13%, mirrored, as on a real sheet. The print turns with the roll because it belongs to the paper.
4. **Light.** It comes from the top left. The roll is shaded round its shape, throws a soft shadow to the right on the picture under it, and shades the flat paper in front of it a little. The cut edge of the paper is lighter, and inside the roll it gets darker.
5. **In your hand.** Each end of the roll has its own spring. The end nearer your pointer is quicker, the other follows, so the roll twists a little while it moves (never more than 13% of the width). Grab the roll and it stays under your pointer; press somewhere else and it first comes to you calmly. A click or an arrow key makes it glide there.
6. **At the ends.** At 100 the last bit of the edge still curls up, so there is always something to grab. At 0 the roll hangs over the left side a little.
7. **Spring back.** With \`springBack\`, letting go sends it back to \`defaultPosition\`: quick, the far end first, a little too far, then it settles.
8. **The intro.** The first time a third of it is on screen, the paper rolls up slowly from fully open, goes a little past its resting place and opens again. It stops the moment someone touches it.
9. **The labels.** They sit in the bottom corners. Each one fades out quickly when the roll comes near and comes back slowly after it.`;

export function installPrompt(tsSource: string) {
  return `# Paper Roll Slider

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A before and after slider without a line: the "before" picture is a sheet of paper that rolls up and shows the "after" picture under it.

## Before you build: one question

Look through this project first: its pages and sections, and the pictures it already has. Look for pairs that show the same thing twice, like a sketch and the finished page, an old and a new design, or a photo before and after editing. Then ask me this in one message and wait for my answer:

- **Where should it go, and which two pictures does it compare?** Suggest the 1–3 places that fit best (for example a case study, a redesign story, or a section that shows what an edit does), each with the pair of pictures you found for it. I can pick one of them or name another.
  *Why: it needs two pictures that line up, so the place and the pair are one choice. If they don't line up, the roll shows two different things instead of a change.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The paper is the design: a flat sheet that rolls round itself turn by turn, a roll that gets thicker as it goes, its open near end, the print showing through on the back, the end you hold leading while the other follows, and no line or round handle anywhere. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card around the slider, the Type dropdown and the pictures of the Impeccable home page.

${PAPER_ROLL_SLIDER_SHARED_BUILD}

## Use it

\`\`\`tsx
import { PaperRollSlider } from "@/components/ui/paper-roll-slider";

export function Redesign() {
  return (
    <PaperRollSlider
      before="/case-study/sketch.webp"
      after="/case-study/page.webp"
      beforeAlt="The first pencil sketch of the page"
      afterAlt="The finished page"
      aspectRatio="3 / 2"
      className="mx-auto my-12 max-w-4xl"
    />
  );
}
\`\`\`

- Set \`aspectRatio\` to the shape of my pictures, so nothing is cropped. Write real alt text for both.
- It is as wide as its parent. The roll stands a little above the picture and, at the far left, beside it: leave about 40px of room there and don't put it in a box with \`overflow: hidden\`.
- Pictures from another domain need CORS headers. If mine don't have them, tell me; the slider then falls back to its plain version.
- If my pictures are large, use versions about 1600px wide.

${PAPER_ROLL_SLIDER_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The first time it is seen, the paper rolls up from fully open, goes a little past the middle and opens again. Dragging moves the roll back and forth and it gets thicker to the left. Holding it near the bottom makes that end lead. A click anywhere makes it glide there. The labels step aside when the roll comes near.
- The two pictures line up: the same thing sits in the same place on both sides of the roll.
- With the keyboard: Tab shows a ring round the slider, the arrow keys move it by 5, Home and End go to the ends.
- It looks right in light and dark mode (check both).
- It stays smooth on a phone and works with a finger: dragging sideways moves the roll, swiping up or down scrolls the page.
- With \`prefers-reduced-motion: reduce\`, there is no intro and the roll goes straight to where you put it.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/paper-roll-slider.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Paper Roll Slider, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A before and after slider without a line: the "before" picture is a sheet of paper that rolls up and shows the "after" picture under it. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages and sections, the pictures it already has (above all pairs that show the same thing twice), the way it writes short labels, and its theme: color variables, radius tokens, Tailwind or shadcn theme, light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and which two pictures does it compare?** Suggest the 1–3 places that fit best (a case study, a redesign story, a section that shows what an edit does), each with the pair of pictures you found.
      *Why: it needs two pictures that line up, so the place and the pair are one choice.*
   2. **What happens when someone lets go?** It stays where they left it (suggested when people should study both pictures), or the paper springs back and rolls up again (suggested when the "after" picture is the real star and "before" is only a quick look).
      *Why: it decides which picture people see most of the time.*
   3. **The paper?** Keep the warm white (suggested), or tint its back with one of my light color variables; name which one you'd use. Also the roll: slim, as designed (suggested), or thick.
      *Why: the back of the paper is the only color the slider adds, so it is what ties it to my brand.*
   4. **The labels?** "Before" and "After" (suggested), words that say more (like "Sketch" and "Live page"), or none.
      *Why: they are the only text on it, and good ones tell the story without a caption.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief: one line for the place and the pictures, what happens on letting go, the paper and the labels, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and the pictures: where it is rendered, \`before\`, \`after\`, their alt texts and \`aspectRatio\`.
- Letting go: \`springBack\`, and \`defaultPosition\` for where it rests (about 14 with springBack).
- The paper: \`paper\` as my theme variable, and \`curl\` (0.8 slim, 1 as designed, 1.3 thick). If my corners differ, \`radius\` as my token.
- The labels: \`beforeLabel\` and \`afterLabel\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The paper is the design: a flat sheet that rolls round itself turn by turn, a roll that gets thicker as it goes, its open near end, the print showing through on the back, the end you hold leading while the other follows, and no line or round handle anywhere. Keep them exactly as in the source. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the card around the slider, the Type dropdown and the pictures of the Impeccable home page).

${PAPER_ROLL_SLIDER_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
import { PaperRollSlider } from "@/components/ui/paper-roll-slider";

// From my brief. Leave out any prop that stays at its default.
export function Redesign() {
  return (
    <PaperRollSlider
      before="/case-study/sketch.webp"
      after="/case-study/page.webp"
      beforeAlt="The first pencil sketch of the page"
      afterAlt="The finished page"
      beforeLabel="Sketch"
      afterLabel="Live page"
      springBack
      defaultPosition={14}
      paper="var(--secondary)" // my variable, a light one
      radius="var(--radius)"
      aspectRatio="3 / 2"
      className="mx-auto my-12 max-w-4xl"
    />
  );
}
\`\`\`

- Read the paper color from my theme (CSS variables, or the variables behind my Tailwind or shadcn theme). Never write a hex code for it. If the variable turns dark in dark mode, tell me: the paper then turns dark too.
- If a color variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- Set \`aspectRatio\` to the shape of my pictures, so nothing is cropped. Write real alt text for both.
- It is as wide as its parent. Leave about 40px of room above it and on its left, and don't put it in a box with \`overflow: hidden\`.
- Pictures from another domain need CORS headers. If mine don't have them, tell me; the slider then falls back to its plain version.

${PAPER_ROLL_SLIDER_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My pictures, my paper color and my labels show, and the two pictures line up on both sides of the roll.
- The first time it is seen, the paper rolls up from fully open, goes a little past its resting place and opens again. Dragging moves the roll back and forth and it gets thicker to the left. A click anywhere makes it glide there. Letting go does what I chose.
- With the keyboard: Tab shows a ring round the slider, the arrow keys move it by 5, Home and End go to the ends.
- It looks right in light and dark mode (check both), and the roll stands out from both pictures.
- It stays smooth on a phone and works with a finger: dragging sideways moves the roll, swiping up or down scrolls the page.
- With \`prefers-reduced-motion: reduce\`, there is no intro and the roll goes straight to where you put it.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/paper-roll-slider.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
