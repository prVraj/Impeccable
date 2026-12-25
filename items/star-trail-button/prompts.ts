/* ---------- Star Trail button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks three short questions, then fits it through the component's own props. */

const STAR_TRAIL_BUTTON_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/star-trail-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the stars are drawn on one canvas behind the label and the rest is plain CSS.
- JavaScript project? Name the file \`star-trail-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/star-trail-button.tsx\`
- Keep these exports and their names: \`StarTrailButton\`, \`StarTrailButtonProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`REST\`, \`ARRIVE_MS\`, \`LIGHT_MS\`, \`DIM_MS\`, \`SOFT\`, \`CALM\`, \`SPACE\`, \`DRIFT\`, \`TURN\`, \`REST_TRAIL\`, \`TRAIL\`, \`TRAIL_MS\`, \`SPIN\`, \`SPIN_TRAIL\`, \`SPIN_MS\`, \`CALM_MS\`, \`HOLD_MS\`, \`LIGHT_FOLLOW_MS\`, \`FOLLOW_MS\`, \`HOME_MS\`, \`HOME\`, \`TINTS\`, \`LEVELS\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the stars stand still and only fade brighter on hover or focus. Keyboard focus shows a ring and wakes the button from its middle, and Enter or Space plays the press. A tap plays the whole move once. A disabled button is dimmed and still. A hidden tab, or a button scrolled off screen, stops drawing.`;

const STAR_TRAIL_BUTTON_HOW = `## How the sky works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **At rest.** A 44px pill in the page's own colors. A canvas behind the label shows the stars at 28% strength, turning slowly round a point near the right end. They fade in over a second when the button first shows.
2. **The stars.** They are scattered over a round patch of sky larger than the pill, so no corner is empty as it turns. Every star moves on a circle round the still point. Most have the label's color, and about a third lean to a second color that suits light or dark stars.
3. **The light.** On hover a soft round light spreads from the pointer (780ms, quick at first, then gentle). Inside it the stars are at full strength, outside they stay faint. Only the stars change. The pill and the label keep their colors.
4. **The trails.** Each star is drawn as an arc from where it was to where it is, faint at the tail and bright at the head. While you stay, the still point glides to the pointer and the arcs slowly grow to about a tenth of a circle, like a camera left open.
5. **Press.** The sky speeds up in about 0.2 seconds and the trails stretch to about a third of a circle. A quick click still spins for 420ms. On release it slows down gently.
6. **Leave.** The stars dim to their resting strength in 280ms: slow in, fast out. The still point drifts back to its own place.
7. **The label.** Lit stars are held back to about a fifth right behind the label, and the label has a soft edge in the pill's color, so it always reads.
8. **Drawing.** One canvas the size of the button, and it stays see-through, so the pill's color is never touched. The loop runs only while the button is on screen and the tab is open. Everything runs on elapsed time, so it feels the same on slow phones and fast screens.`;

export function installPrompt(tsSource: string) {
  return `# Star Trail button

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A quiet pill with faint stars that never stop turning behind its label. Point at it and they light up from the pointer, turn round it and trail longer the longer you stay. Press and the whole sky spins. The pill itself never changes color.

## Before you build: one question

Look through this project first: its pages, its header, its hero and its main buttons. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace (for example an "Explore" button in the hero, a "See what's new" button, or the button that opens the product). Keep the button's label, link and click handler.
  *Why: it moves a little all the time, so it belongs on the one button you want people to notice, not on every button of a page.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The quiet pill whose color stays put on hover, the faint stars that keep turning, the light that spreads from the pointer, the trails that grow while you stay, the spin on press and the fast dim are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label, click handler and form wiring. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card behind the button and its "Galaxy" label.

${STAR_TRAIL_BUTTON_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { StarTrailButton } from "@/components/ui/star-trail-button";

export function Explore() {
  return <StarTrailButton onClick={() => explore()}>Galaxy</StarTrailButton>;
}
\`\`\`

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`, \`ref\`). In a form, set \`type="submit"\`. If it should open another page, navigate from \`onClick\` with this project's router.
- \`className\` and \`style\` go on the button itself. It is 44px tall.

${STAR_TRAIL_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest, faint stars turn slowly behind the label. On hover they light up from the pointer in under a second and turn round it, and the pill keeps its color. The trails keep growing for about three seconds. While pressed the sky spins. When the pointer leaves, the stars dim in about a quarter of a second.
- It looks right in light and dark mode (check both): the pill, the label and the stars all follow the theme.
- On a phone, the faint stars turn, and a tap lights them, spins the sky once and dims them again. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the stars stand still and only fade brighter on hover or focus.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/star-trail-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Star Trail button, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A quiet pill with faint stars that never stop turning behind its label. Point at it and they light up from the pointer, turn round it and trail longer the longer you stay. Press and the whole sky spins. The pill itself never changes color. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages, its header, its hero, its main buttons, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace (for example an "Explore" button in the hero, a "See what's new" button, or the button that opens the product).
      *Why: it moves a little all the time, so it belongs on the one button you want people to notice, not on every button of a page.*
   2. **The star color?** Keep the default (the same color as the label, suggested), or name which of my theme colors you'd use for the stars.
      *Why: the stars are the only decoration, so this is what makes it feel like my brand.*
   3. **The pill and label?** Keep the default (my page background and text color, suggested), or name which of my surface color variables you'd use and the label color on it.
      *Why: the pill never changes color, so it should sit quietly next to my other buttons.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's label, link, click handler and form wiring.
- The stars: \`starColor\`, from my theme.
- The pill and label: \`color\` and \`textColor\`, as my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The quiet pill whose color stays put on hover, the faint stars that keep turning, the light that spreads from the pointer, the trails that grow while you stay, the spin on press and the fast dim are the design. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the card behind the button and its "Galaxy" label).

${STAR_TRAIL_BUTTON_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { StarTrailButton } from "@/components/ui/star-trail-button";

// From my brief. Leave out any prop that stays at its default.
export function Explore() {
  return (
    <StarTrailButton
      starColor="var(--primary)" // my theme's variables, not hex
      color="var(--card)"
      textColor="var(--foreground)"
      onClick={() => explore()}
    >
      Galaxy
    </StarTrailButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- The stars are thin, so pick a color with strong contrast against the pill, and check it in both themes.
- \`className\` and \`style\` go on the button itself. It is 44px tall.

${STAR_TRAIL_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest, faint stars in my star color turn slowly behind the label. On hover they light up from the pointer in under a second and turn round it, and the pill keeps my color. The trails keep growing for about three seconds. While pressed the sky spins. When the pointer leaves, the stars dim in about a quarter of a second.
- It looks right in light and dark mode (check both): the pill, the label and the stars all follow the theme.
- On a phone, the faint stars turn, and a tap lights them, spins the sky once and dims them again. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the stars stand still and only fade brighter on hover or focus.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/star-trail-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
