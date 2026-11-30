/* ---------- Chip Trace button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks three short questions, then fits it through the component's own props. */

const ONE_LINE = `A black button that sits on a hidden circuit board like a chip. The moment it is pressed (as it shrinks), a few thin traces, one or two at a time, grow out of its edges like pins, starting nearest the spot that was pressed: each line draws itself outward with a small bright tip, bends at 45 degrees with its neighbour and fades away along its length, bright at the button and gone at its end, so it melts into the page. No dots at the ends. The board stays for as long as the button is held down and leaves fast from the middle out on release; a quick tap still draws the whole board, rests a moment, then leaves. In slow and calm, out fast. Nothing moves inside the button. Black and white only.`;

const CHIP_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/chip-trace-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the board is drawn on one small canvas behind the button with the browser's own 2D drawing.
- JavaScript project? Name the file \`chip-trace-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/chip-trace-button.tsx\`
- Keep these exports and their names: \`ChipTraceButton\`, \`ChipTraceButtonProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`ROOM_X\`, \`ROOM_Y\`, \`PITCH\`, \`LINE\`, \`STAGGER_MS\`, \`DRAW_MS\`, \`DRAW_PER_PX\`, \`HOLD_MS\`, \`EXIT_MS\`, \`EXIT_SPREAD_MS\`, \`TRACE_GLOW\`, \`TAIL\`, \`STOPS\`, \`TIP_GLOW\`, \`FAR_DIM\`, \`CALM_IN_MS\`, the easing curves \`grow\`, \`glide\` and \`go\`, the board drawing in \`makeBoard\` and the \`CSS\` block with its easing curves. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` nothing draws or travels: the finished board fades in softly in place, rests and leaves. Holding Enter or Space works like a press, from the middle; letting go of the key (or leaving the button) releases it. A click made from code with no press before it plays the whole board and lets it go by itself. Keyboard focus shows a ring. A disabled button is dimmed and never glows. Hover lifts the fill a touch only on devices with a real pointer, so it never sticks after a tap. The canvas draws only while the board shows and stops on its own, and it is trimmed near the side of the window so the page never scrolls sideways.`;

const CHIP_HOW = `## How the board moves

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **At rest.** A 44px button with 8px corners (smoothed corners where the browser supports \`corner-shape\`): a near black fill with a faint top to bottom shade, a thin light edge, a lit line along the top inside and a small shadow. The circuit board around it is invisible.
2. **The board.** Laid out once for the button's size on a canvas behind it that reaches 40px above and below and 56px to each side, and never under the button itself. On every side, a few single traces and pairs 5px apart leave the edge like the pins of a chip, with wide gaps between them so the board stays airy. Groups left of the middle bend left, right of it bend right, the middle runs straight out. Each group bends at 45 degrees and keeps its spacing through the bend (each trace starts its bend a little later than its neighbour, the way real boards are routed), never further than the gap to the next group, so traces never cross. Every trace fades out along its length: full strength where it leaves the button, easing down to nothing at its end (a gradient along the trace, strength \`(1 - f)^1.4\`), so it melts into the page and gives depth. No dots, rings or halos at the ends; ends often step in little staircases. A seeded random makes it the same board every time for the same size, like a real chip.
3. **In, slow and calm.** It starts on press (pointer down, the moment the button shrinks), not on click. The pins nearest the pressed spot start at once and the farthest up to 240ms later. Each trace draws itself outward from the button edge over about 0.8 seconds (620ms plus 8ms per px of length, so all travel at about the same speed) on a curve that eases off, travels and lands softly (\`cubic-bezier(.4, .3, .1, 1)\`), with a small bright tip and a soft glow that dim as it travels out and lands. Traces start at 60% strength at the button edge so it stays subtle, and the far pins rest dimmer than the near ones. Nothing moves inside the button, and pressing it shrinks only the button to 97%, never the board.
4. **Hold.** The finished board rests for 420ms.
5. **Out, fast.** Every part fades in 260ms on an accelerating curve (\`cubic-bezier(.4, 0, .9, .55)\`), starting at the pressed spot and reaching the far pins 110ms later, so it leaves from the middle out. It starts the moment the button is released (listened for on the whole window, so letting go anywhere, or the browser taking over for a scroll, still counts). After a quick tap it waits until the board has fully drawn in, plus 160ms, so a tap still shows the whole story; it is gone about 1.6 seconds after a quick tap. A new press sends the board drawn so far out at once and draws a new one from the new spot.
6. **Timing and color.** Every step runs on the clock, not on frame counts, so it takes the same time on slow phones and fast screens. The traces take the text color around the button unless \`glowColor\` is set, read again on every click, so they show as dark lines on a light page, as a light glow on a dark page, and follow a theme switch.`;

const USE_IT = `\`\`\`tsx
"use client";
import { ChipTraceButton } from "@/components/ui/chip-trace-button";

export function NewProjectAction() {
  return <ChipTraceButton onClick={() => createProject()}>Create New</ChipTraceButton>;
}
\`\`\``;

export function installPrompt(tsSource: string) {
  return `# Chip Trace button

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${ONE_LINE}

## Before you build: one question

Look through this project first: its "Create", "New", "Add" and "Start" buttons, its toolbars, empty states and dashboards, and how much free space sits around them. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace or the spots it fits best (for example the main button of an empty state, a "New project" button with space around it, or a hero's main action). Keep that button's label and click handler.
  *Why: the board glows in the space around the button, so it belongs on one main action with some room around it, not in a tight toolbar row.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The near black button with its thin light edge, the hidden circuit board around it (single traces and pairs leaving its edges like pins, bending at 45 degrees and fading out toward their ends), the traces drawing out slowly from the pressed spot, and the fast exit about two seconds after the click are the design. Keep them exactly as in the source, with their sizes, colors and timing. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label and click handler. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the dotted card behind the button and its "Create New" label (use my own label).

${CHIP_SHARED_BUILD}

## Use it

${USE_IT}

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`). In a form, set \`type="submit"\`.
- The board plays by itself on every press and stays while it is held; \`onClick\` runs as usual on release, after the board has started, so it is seen even when the click opens a dialog or a new page at once.
- \`className\` and \`style\` go on the button itself. It is 44px tall with 18px each side.
- The board reaches 40px above and below the button and 56px to each side. If its parent hides overflow, leave that much room inside it, or the traces are cut off.

${CHIP_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a plain near black button with a plus and my label, and nothing around it. The moment I press it (as it shrinks), a few circuit traces draw themselves out of the button's edges, nearest the spot I pressed first, each with a small bright tip, and fade out toward their ends with no dots there. If I keep holding, the board stays; when I let go it leaves fast from the middle out. A quick tap still draws the whole board, then it leaves. Nothing moves inside the button. Pressing again sends the old board out at once and draws a new one from the new spot.
- It looks right in light and dark mode (check both): dark traces on the light page, a light glow on the dark page, and the button near black with a visible edge on both.
- On a phone, a tap lights it from under my finger and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing draws or travels: the finished board fades in softly in place, rests and leaves.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/chip-trace-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Chip Trace button, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its "Create", "New", "Add" and "Start" buttons, its toolbars, empty states and dashboards, how much free space sits around them, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace (the main button of an empty state, a "New project" button with space around it, a hero's main action), keeping that button's label and click handler.
      *Why: the board glows in the space around the button, so it belongs on one main action with some room around it, not in a tight toolbar row.*
   2. **The colors?** Keep the black button with traces in my text color (suggested), or match my brand: name which of my existing color variables you'd use for the button fill, the label and plus on it, and the traces (my text color or muted text color, so they show on my page in both themes).
      *Why: the button is the chip and the traces are the board around it; the traces must contrast with my page, not with the button.*
   3. **The plus before the label?** Keep it (suggested), or hide it when the label already says what it makes or my buttons never use icons.
      *Why: it should match how my other buttons look.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place, the fill, label and trace colors, the plus), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's label and click handler.
- The colors: \`color\`, \`textColor\` and \`glowColor\`, as my theme's CSS variables.
- The plus: \`icon\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The button shape with its thin light edge, the hidden circuit board around it (single traces and pairs leaving its edges like pins, bending at 45 degrees and fading out toward their ends), the traces drawing out slowly from the pressed spot, and the fast exit about two seconds after the click stay exactly as in the source, with their sizes and timing. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the dotted card behind the button and its "Create New" label).

${CHIP_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { ChipTraceButton } from "@/components/ui/chip-trace-button";

// From my brief. Leave out any prop that stays at its default.
export function NewProjectAction() {
  return (
    <ChipTraceButton
      color="var(--primary)" // my theme's variables, not hex
      textColor="var(--primary-foreground)"
      glowColor="var(--muted-foreground)" // the traces sit on my page, so a text color shows in both themes
      icon={true}
      onClick={() => createProject()}
    >
      New project
    </ChipTraceButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- The traces are drawn on my page around the button, so pick a trace color that reads on my page background in both light and dark mode. Leaving \`glowColor\` out uses the text color around the button, which always does.
- \`className\` and \`style\` go on the button itself (44px tall). Leave 40px of room above and below it and 56px to each side if its parent hides overflow.

${CHIP_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a plain button in my fill color with my label (and the plus if I kept it), and nothing around it. The moment I press it, a few traces in my trace color draw themselves out of the button's edges, nearest the spot I pressed first, and fade out toward their ends with no dots there. If I keep holding, the board stays; when I let go it leaves fast from the middle out. A quick tap still draws the whole board, then it leaves. Nothing moves inside the button. Pressing again sends the old board out at once and draws a new one from the new spot.
- It looks right in light and dark mode (check both): the label reads on the fill and the traces show on my page in both.
- On a phone, a tap lights it from under my finger and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing draws or travels: the finished board fades in softly in place, rests and leaves.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/chip-trace-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
