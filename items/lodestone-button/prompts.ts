/* ---------- Lodestone button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks three short questions, then fits it through the component's own props. */

const LODESTONE_BUTTON_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/lodestone-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the filings are drawn on one canvas inside the button and the rest is plain CSS.
- JavaScript project? Name the file \`lodestone-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/lodestone-button.tsx\`
- Keep these exports and their names: \`LodestoneButton\`, \`LodestoneButtonProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`OVER\`, \`EDGE_STEP\`, \`EDGE_WIDE\`, \`GRID\`, \`MOST\`, \`LONG\`, \`THIN\`, \`PUSH_IN\`, \`PUSH_OUT\`, \`PULL_OUT\`, \`LEAN\`, \`SPIKES\`, \`WAKE_MS\`, \`LEAVE_MS\`, \`FLIP_MS\`, \`HOLD_MS\`, \`SPRING\`, \`DRAG\`, \`BURST\`, \`QUIET\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` nothing moves and the outline only gets stronger. Keyboard focus shows a ring and wakes the button from its middle, and Enter or Space plays the press. A tap plays the whole move once. A disabled button is dimmed and still. A hidden tab, or a button scrolled off screen, stops drawing.`;

const LODESTONE_BUTTON_HOW = `## How the magnet works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **At rest.** Several hundred short lines lie along the edge, each slightly off and slightly turned, so together they read as a rough outline. A second layer lies hidden on the plate. Nothing moves and no loop runs.
2. **The push.** On hover the magnet comes up to strength in 640ms. Filings within 33px of the pointer are pushed out to a ring with an empty 14px circle in the middle. They gather into 20 spikes and turn to point away from the tip. Hidden ones show as they are moved.
3. **The follow.** Each filing is on its own soft spring with its own pace, so the ring trails the pointer and closes up behind it.
4. **Press.** The magnet turns over in 170ms. Filings on the plate within 58px rush in and stand in spikes round the tip. The outline only leans in by a few pixels, so the button never loses its shape. A quick click still shows the pull for 260ms.
5. **Let go.** Every filing near the tip gets a kick outward, then settles back to its place. Leaving lets go in 240ms.
6. **The label.** Filings behind the label are drawn at about a quarter of their strength, and the label has a soft edge in the plate's color, so it always reads.
7. **Drawing.** One canvas reaches 14px past the button, and never past the screen's side. The springs step at a fixed pace on elapsed time, so it feels the same on slow phones and fast screens. The places are repeatable, so the same button always looks the same.`;

export function installPrompt(tsSource: string) {
  return `# Lodestone button

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A button whose outline is made of iron filings, with the pointer as a magnet. Point at it and the filings part into a spiked ring round the pointer. Press and they rush in; let go and they burst out and settle back.

## Before you build: one question

Look through this project first: its pages, its header, its hero and its main buttons. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace (for example a "Create" or "New project" button, an empty state's one action, or a secondary button in the hero). Keep the button's label, link and click handler.
  *Why: people have to move over it to enjoy it, so it belongs where there is quiet space and time to play.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The outline made of loose filings, the spiked ring that parts round the pointer, the pull on press with the outline leaning in, the burst when you let go and the slow settling are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label, click handler and form wiring. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the card behind the button and its "Create" label.

${LODESTONE_BUTTON_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { LodestoneButton } from "@/components/ui/lodestone-button";

export function CreateAction() {
  return <LodestoneButton onClick={() => create()}>Create</LodestoneButton>;
}
\`\`\`

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`, \`ref\`). In a form, set \`type="submit"\`. If it should open another page, navigate from \`onClick\` with this project's router.
- \`className\` and \`style\` go on the button itself. It is 48px tall with 14px corners. Filings stand up to 14px past the edge, so don't put it right against the edge of a box with \`overflow: hidden\`.

${LODESTONE_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest a rough, fine outline of filings surrounds the label. On hover the filings part round the pointer into a spiked ring and follow it. While pressed they rush in toward the tip and the outline leans in. On release they burst out and settle within about a second. The label stays easy to read the whole time.
- It looks right in light and dark mode (check both): the filings stand out on the plate in both.
- On a phone, a tap pulls the filings in, throws them out and lets them settle. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing moves and the outline only gets stronger.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/lodestone-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Lodestone button, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A button whose outline is made of iron filings, with the pointer as a magnet. Point at it and the filings part into a spiked ring round the pointer. Press and they rush in; let go and they burst out and settle back. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages, its header, its hero, its main buttons, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace (for example a "Create" or "New project" button, an empty state's one action, or a secondary button in the hero).
      *Why: people have to move over it to enjoy it, so it belongs where there is quiet space and time to play.*
   2. **The color of the filings?** Keep the default (my page's text color, so black on light and white on dark, suggested), or name which of my theme colors you'd use.
      *Why: the filings draw the whole button, so one strong color looks like iron and a pale one disappears.*
   3. **The plate and label colors?** Keep the default (my page background, with a label in the same color as the filings, suggested), or name which of my surface color variables you'd use and the label color on it.
      *Why: the plate decides if it reads as an outline button or a solid one next to my other buttons.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's label, link, click handler and form wiring.
- The filings: \`filingsColor\`, from my theme.
- The plate and label: \`color\` and \`textColor\`, as my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The outline made of loose filings, the spiked ring that parts round the pointer, the pull on press with the outline leaning in, the burst when you let go and the slow settling are the design. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the card behind the button and its "Create" label).

${LODESTONE_BUTTON_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { LodestoneButton } from "@/components/ui/lodestone-button";

// From my brief. Leave out any prop that stays at its default.
export function CreateAction() {
  return (
    <LodestoneButton
      filingsColor="var(--foreground)" // my theme's variables, not hex
      color="var(--card)"
      textColor="var(--foreground)"
      onClick={() => create()}
    >
      Create
    </LodestoneButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- The filings are thin, so pick a color with strong contrast against the plate, and check it in both themes.
- \`className\` and \`style\` go on the button itself. It is 48px tall with 14px corners. Filings stand up to 14px past the edge, so don't put it right against the edge of a box with \`overflow: hidden\`.

${LODESTONE_BUTTON_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest a rough, fine outline of filings in my color surrounds the label. On hover the filings part round the pointer into a spiked ring and follow it. While pressed they rush in toward the tip and the outline leans in. On release they burst out and settle within about a second. The label stays easy to read the whole time.
- It looks right in light and dark mode (check both): the filings stand out on the plate in both.
- On a phone, a tap pulls the filings in, throws them out and lets them settle. There is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing moves and the outline only gets stronger.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/lodestone-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
