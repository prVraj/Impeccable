/* ---------- Peel Back ----------
 * Install: adds the exact component; asks only where it goes and which picture (or pair) it shows.
 * Blend: asks four short questions, then fits it through the component's own props. */

const PEEL_BACK_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/peel-back.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the sheet is drawn with WebGL 2 on one canvas and the rest is CSS.
- JavaScript project? Name the file \`peel-back.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/peel-back.tsx\`
- Keep these exports and their names: \`PeelBack\`, \`PeelBackProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the CSS block, the four shader texts and the tuning values at the top (\`BEND\`, \`TILT\`, \`OPEN\`, \`MOST\`, \`TURN\`, \`FLICK\`, \`HAND\`, \`CALM\`, \`BACK\`, \`SHOW\`, \`LIFT\`, \`ROOM\`, \`RIBS\`, \`LENS\`, \`RIB_SOFT\`) exactly as written. They are the design.
- Keep the fallbacks: normal \`<img>\` tags lie under the canvas, so a picture shows before the script runs; without WebGL 2, or when another domain doesn't let its pixels be read, the before is cut along a straight diagonal instead; a finger that starts on the loose part or the top right corner pulls it, anywhere else it scrolls the page; it is a real slider for the keyboard (arrow keys, Page Up, Page Down, Home, End) and screen readers; it draws only while something moves and it is on screen; with \`prefers-reduced-motion: reduce\` there is no intro and no gliding.`;

const PEEL_BACK_HOW = `## How the peel works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **Two layers.** The \`after\` picture lies at the bottom. A sheet is stuck on top of it. At rest 30% of the picture is free: the top right corner of the sheet is peeled off and lies folded back over the rest.
2. **The bend.** The sheet doesn't fold flat. It runs up round a soft bend (radius 8.8% of the width) and lies back, face down. The sides of the sheet follow that bend, which gives the loose part its S-shaped edges. While little is loose, the bend is tighter.
3. **Ribbed film** (the default, when there is no \`before\`). 21 upright ribs, each a small lens that gathers a strip 2.7 times its own width and bends red and blue a touch apart. The ribs belong to the film: on the loose part they are mirrored over the fold, so they cross the ribs below.
4. **Frosted film** (\`film="frosted"\`). The same clear sheet without ribs, blurred evenly and about three times as soft.
5. **Print** (as soon as there is a \`before\`). An opaque sheet with that picture on it. The loose part shows its paper back in the \`paper\` color, with the print showing through at 12%.
6. **Light.** The loose part throws a soft shadow down and to the right on the sheet below. The bend shades the picture beside it. The cut edge is a hair of white.
7. **In your hand.** The corner follows the pointer and the fold turns with it: pull left and it stands upright, pull down and it lies level. By hand it never comes off completely (96% at most).
8. **Letting go.** Past half it falls open slowly to 88% and leaves a strip at the bottom to pull back. Before half it lies down again, faster, to 30%. Once open, pulling it back by 20% is enough to send it down. A tap does the same. With \`stay\` it stays where it was left.
9. **The intro.** The first time a third of it is on screen, the corner peels back slowly from 0 to its resting place. It stops the moment someone touches it. With a mouse over it, the corner lifts another 3.5%.`;

export function installPrompt(tsSource: string) {
  return `# Peel Back

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A before and after without a slider: a sheet lies on the picture with its corner peeled back, and you pull it off to see the picture underneath.

## Before you build: one question

Look through this project first: its pages and sections, and the pictures it already has. Look for one strong photo that is worth uncovering, or a pair that shows the same thing twice (an old and a new design, a photo before and after editing). Then ask me this in one message and wait for my answer:

- **Where should it go, and which picture does it uncover?** Suggest the 1–3 places that fit best (for example a product page, a portfolio piece, a launch teaser or a redesign story), each with the picture or the pair you found for it. I can pick one of them or name another.
  *Why: with one picture the sheet is ribbed glass over it, with two it is a print of the first one, so the place and the picture decide what people see.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The sheet is the design: a corner that is already 30% off, a soft round bend instead of a flat fold, sides that follow that bend, ribs that turn over with the film and cross the ones below, a fold that turns with the hand, slow to open and quicker to lie down again. No line, handle or button is added. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card around the picture, the Type dropdown and the pictures of the statue, the flower and the island.

${PEEL_BACK_SHARED_BUILD}

## Use it

\`\`\`tsx
import { PeelBack } from "@/components/ui/peel-back";

export function Teaser() {
  return (
    <PeelBack
      after="/launch/cover.webp"
      afterAlt="The new Impeccable UI home page on a laptop"
      aspectRatio="4 / 5"
      className="mx-auto mt-12 mb-28 max-w-sm"
    />
  );
}
\`\`\`

- One picture: give only \`after\`. Two pictures: add \`before\` and \`beforeAlt\`; they must line up, so the same thing sits in the same place in both.
- Set \`aspectRatio\` to the shape of my picture, so nothing is cropped. Write real alt text.
- It is as wide as its parent. The loose part hangs over the left side and below: leave about 40px on the left and a fifth of its height below, and don't put it in a box that cuts it off tightly.
- Pictures from another domain need CORS headers. If mine don't have them, tell me; it then falls back to its plain version.
- If my pictures are large, use versions about 1200px wide.

${PEEL_BACK_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The first time it is seen, the corner peels back slowly and stops with 30% of the picture free. Pulling the corner moves the sheet with your hand and the fold turns. Let go past half: it falls open to 88%. Let go before half: it lies down again to 30%. A tap switches between the two.
- With the keyboard: Tab shows a ring round the picture, the arrow keys peel by 5, Home and End go to the ends.
- It looks right in light and dark mode (check both).
- It stays smooth on a phone and works with a finger: pulling the corner peels it, swiping anywhere else scrolls the page, and the page never scrolls sideways.
- With \`prefers-reduced-motion: reduce\`, there is no intro: the corner is already peeled back, and it goes straight to where you put it.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/peel-back.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Peel Back, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A before and after without a slider: a sheet lies on the picture with its corner peeled back, and you pull it off to see the picture underneath. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages and sections, the pictures it already has (strong single photos, and pairs that show the same thing twice), and its theme: color variables, radius tokens, Tailwind or shadcn theme, light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and which picture does it uncover?** Suggest the 1–3 places that fit best (a product page, a portfolio piece, a launch teaser, a redesign story), each with the picture or the pair you found.
      *Why: one picture gets a clear film over it, two pictures get a print of the first one, so this decides the look.*
   2. **Which sheet?** Ribbed film (suggested for one photo with strong shapes), frosted film (calmer, for soft or busy photos), or a print of my "before" picture (only when I have two that line up). For a print, also name which of my light color variables its paper back takes, or keep the warm white.
      *Why: it is what covers most of the picture at rest, so it sets the mood.*
   3. **How much is peeled off at rest?** 30%, as designed (suggested), about 15% for a small hint, or about 45% when the picture underneath should win.
      *Why: it decides how much people see before they touch it.*
   4. **What happens when someone lets go?** It falls open or lies down again by itself (suggested), or it stays where they left it (good when people should compare two pictures closely).
      *Why: by itself it feels like a reveal, staying put makes it a tool.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief: one line for the place and the picture, the sheet, how much is peeled and letting go, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and the pictures: where it is rendered, \`after\`, \`before\`, their alt texts and \`aspectRatio\`.
- The sheet: \`film\`, \`frost\` (0.6 clearer, 1 as designed, 1.5 softer), and \`paper\` as my theme variable for a print. If my corners differ, \`radius\` as my token.
- How much is peeled off: \`defaultPeel\`.
- Letting go: \`stay\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The sheet is the design: a corner that is already 30% off, a soft round bend instead of a flat fold, sides that follow that bend, ribs that turn over with the film and cross the ones below, a fold that turns with the hand, slow to open and quicker to lie down again. No line, handle or button is added. Keep them exactly as in the source. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the card around the picture, the Type dropdown and the pictures of the statue, the flower and the island).

${PEEL_BACK_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
import { PeelBack } from "@/components/ui/peel-back";

// From my brief. Leave out any prop that stays at its default.
export function Redesign() {
  return (
    <PeelBack
      before="/case-study/old-page.webp"
      after="/case-study/new-page.webp"
      beforeAlt="The old home page"
      afterAlt="The new home page"
      paper="var(--secondary)" // my variable, a light one
      radius="var(--radius)"
      defaultPeel={30}
      stay
      aspectRatio="4 / 5"
      className="mx-auto mt-12 mb-28 max-w-sm"
    />
  );
}
\`\`\`

- Read the paper color from my theme (CSS variables, or the variables behind my Tailwind or shadcn theme). Never write a hex code for it. If the variable turns dark in dark mode, tell me: the paper then turns dark too.
- If a color variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- Set \`aspectRatio\` to the shape of my picture, so nothing is cropped. Write real alt text.
- It is as wide as its parent. The loose part hangs over the left side and below: leave about 40px on the left and a fifth of its height below, and don't put it in a box that cuts it off tightly.
- Pictures from another domain need CORS headers. If mine don't have them, tell me; it then falls back to its plain version.

${PEEL_BACK_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My picture and the sheet I chose show, with as much peeled off as I chose. With two pictures, they line up on both sides of the fold.
- The first time it is seen, the corner peels back slowly from 0. Pulling it moves the sheet with your hand and the fold turns. Letting go does what I chose.
- With the keyboard: Tab shows a ring round the picture, the arrow keys peel by 5, Home and End go to the ends.
- It looks right in light and dark mode (check both).
- It stays smooth on a phone and works with a finger: pulling the corner peels it, swiping anywhere else scrolls the page, and the page never scrolls sideways.
- With \`prefers-reduced-motion: reduce\`, there is no intro and it goes straight to where you put it.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/peel-back.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
