/* ---------- Live Wire button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks three short questions, then fits it through the component's own props. */

const LIVE_WIRE_BUTTON_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/live-wire-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the wire is drawn on one canvas around the button and the rest is plain CSS.
- JavaScript project? Name the file \`live-wire-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/live-wire-button.tsx\`
- Keep these exports and their names: \`LiveWireButton\`, \`LiveWireButtonProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`OVER\`, \`OPEN_MS\`, \`TAP_OPEN_MS\`, \`LEAVE_MS\`, \`SHUT_MS\`, \`PART_MS\`, \`HOLD_MS\`, \`GAP\`, \`LOOSE\`, \`FOLLOW_MS\`, \`PULSE_MS\`, \`TWANG_MS\`, \`TWANG\`, \`GLOW\`, \`FAR\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the ring fades in whole and still, with no running ends. Keyboard focus shows a ring and wakes the button from its middle, and Enter or Space plays the press. A tap plays the whole move once. A disabled button is dimmed and still. A hidden tab, or a button scrolled off screen, stops drawing.`;

const LIVE_WIRE_BUTTON_HOW = `## How the wire works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **At rest.** A 44px dark pill with a thin lit edge. Nothing is drawn and no loop runs.
2. **The wire wakes.** On hover the code finds the spot on the border nearest the pointer. The wire starts on the opposite side and grows both ways, reaching the pointer in 900ms on a slow, even curve. Each end carries a small bead of light.
3. **The gap.** The ends stop 36px apart, so the circuit stays open. The gap follows the pointer along the border with a short delay, always the short way round. It only jumps to the other side of the pill when that side is clearly nearer, so crossing the middle never makes it flicker.
4. **The strands.** Four colored strands and a white core share one path. Slow waves push each one a few pixels off the edge, and they gather at both ends. Every so often a thin thread jumps the gap for a moment.
5. **Press.** The gap closes in 260ms while the waves flatten, so the loose strands become one clean line. When the ends meet, two bright spots leave that point and run round to the far side. A quick click still shows the closed ring for 200ms.
6. **Let go.** The line swings like a plucked string for a moment and the gap opens again in 520ms. Leaving runs the ends back in 280ms: slow in, fast out.
7. **Drawing.** One canvas reaches 18px past the button, and never past the screen's side, so the page can't scroll sideways. Everything runs on elapsed time, so it feels the same on slow phones and fast screens.`;

export function installPrompt(tsSource: string) {
  return `# Live Wire button

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A dark pill with an open circuit round its edge. Point at it and two ends of a glowing wire run round the border and stop just short of each other at the pointer. Press and they meet, pulling the wire into one clean ring.

## Before you build: one question

Look through this project first: its pages, its header, its hero and its main buttons. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace (for example the main button of the hero, a sign up button, or the one button of a closing section). Keep the button's label, link and click handler.
  *Why: it draws the eye strongly, so it belongs on the single most important button of a page.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The dark pill, the wire that wakes on the far side and runs toward the pointer, the 36px gap that follows it, the loose strands that pull tight on press, the pulse that runs the ring and the twang when you let go are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label, click handler and form wiring. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card behind the button and its "Get started" label.

${LIVE_WIRE_BUTTON_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { LiveWireButton } from "@/components/ui/live-wire-button";

export function HeroAction() {
  return <LiveWireButton onClick={() => start()}>Get started</LiveWireButton>;
}
\`\`\`

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`, \`ref\`). In a form, set \`type="submit"\`. If it should open another page, navigate from \`onClick\` with this project's router.
- \`className\` and \`style\` go on the button itself. It is 44px tall. The light spreads about 18px past the edge, so don't put it right against the edge of a box with \`overflow: hidden\`.

${LIVE_WIRE_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a plain dark pill. On hover a glowing wire starts on the far side and its two ends reach the pointer in just under a second, 36px apart, and the gap follows the pointer. While pressed the ring is closed, tight and bright. On release it swings briefly and opens. When the pointer leaves, it is dark again in about 0.3 seconds.
- It looks right in light and dark mode (check both): the wire shows on both pages.
- On a phone, a tap runs the wire round, closes it once and lets it go. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the ring fades in whole and still, with no running ends.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/live-wire-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Live Wire button, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A dark pill with an open circuit round its edge. Point at it and two ends of a glowing wire run round the border and stop just short of each other at the pointer. Press and they meet, pulling the wire into one clean ring. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages, its header, its hero, its main buttons, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace (for example the main button of the hero, a sign up button, or the one button of a closing section).
      *Why: it draws the eye strongly, so it belongs on the single most important button of a page.*
   2. **The wire color?** Keep the default (violet with ice and peach strands, suggested unless my brand color is bright), or name which of my theme colors you'd use. The strands take that color and its close neighbors.
      *Why: the wire is the only color on the button, so this is what makes it feel like my brand.*
   3. **The pill and label colors?** Keep the default (near black with a soft white label, suggested), or name which of my existing dark color variables you'd use, and the label color on it.
      *Why: the wire is made to shine on a dark pill; a light pill would hide it.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's label, link, click handler and form wiring.
- The wire: \`wireColor\`, from my theme.
- The pill and label: \`color\` and \`textColor\`, as my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The dark pill, the wire that wakes on the far side and runs toward the pointer, the 36px gap that follows it, the loose strands that pull tight on press, the pulse that runs the ring and the twang when you let go are the design. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the card behind the button and its "Get started" label).

${LIVE_WIRE_BUTTON_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { LiveWireButton } from "@/components/ui/live-wire-button";

// From my brief. Leave out any prop that stays at its default.
export function HeroAction() {
  return (
    <LiveWireButton
      wireColor="var(--primary)" // my theme's variables, not hex
      color="var(--foreground)"
      textColor="var(--background)"
      onClick={() => start()}
    >
      Get started
    </LiveWireButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- If my pill color turns light in dark mode (like a foreground variable), check that the wire still shows on it in both themes. If it doesn't, keep the default pill.
- \`className\` and \`style\` go on the button itself. It is 44px tall. The light spreads about 18px past the edge, so don't put it right against the edge of a box with \`overflow: hidden\`.

${LIVE_WIRE_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a plain pill in my pill color. On hover a wire in my color starts on the far side and its two ends reach the pointer in just under a second, 36px apart, and the gap follows the pointer. While pressed the ring is closed, tight and bright. On release it swings briefly and opens. When the pointer leaves, it is dark again in about 0.3 seconds.
- It looks right in light and dark mode (check both): the wire shows on both pages.
- On a phone, a tap runs the wire round, closes it once and lets it go. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the ring fades in whole and still, with no running ends.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/live-wire-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
