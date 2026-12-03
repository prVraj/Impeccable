/* ---------- Dot Board button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks three short questions, then fits it through the component's own props. */

const ONE_LINE = `A square button drawn like a small light board: its face is a grid of tiny round dots, all dimmed, and the dots that spell the label are lit bright. A thin straight frame runs round it with a solid square on each of its four corners. The label is written in column by column when it first shows, the dim dots sink on hover, a click sends a band of light across the dots, and a new label switches the old one off and writes itself in.`;

const DOT_BOARD_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/dot-board-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead to **Check**. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the dots are drawn on one small canvas, the letters are drawn in the file itself (7 dots tall), and the frame is plain CSS.
- JavaScript project? Name the file \`dot-board-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/dot-board-button.tsx\`
- Keep these exports and their names: \`DotBoardButton\`, \`DotBoardButtonProps\`.
- If this project has no \`@/\` import alias, use a relative import to the file instead.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`PITCH\`, \`DOT\`, \`INSET\`, \`PAD_COLS\`, \`HEIGHT\`, \`DIM\`, \`DIM_DARK\`, \`LIT\`, \`GLOW\`, \`WAKE_MS\`, \`WRITE_DELAY\`, \`WRITE_MS\`, \`COL_IN\`, \`OUT_MS\`, \`HOVER_IN\`, \`HOVER_OUT\`, \`HUSH\`, \`SPEED\`, \`LEAD\`, \`TAIL\`, \`BAND\`, \`MAX_BANDS\`, \`STEP_MS\`, \`GAP_COLS\`, \`HOLD_MS\`, \`FADE_COLS\`, the \`GLYPHS\` letter drawings and the \`CSS\` block with its easing curves. They are the design and its timing: everything comes in slow and calm and leaves fast.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the label shows at once and a click only brightens the dim dots for a moment. Hover only works on devices with a real pointer, so nothing sticks after a tap; on a phone, pressing quiets the dots instead. Keyboard focus quiets them too and shows a soft ring. A disabled button fades and never reacts. Nothing is drawn while it is still, off screen or in a hidden tab.`;

const DOT_BOARD_HOW = `## How the board works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The board.** The button is 50px tall and as wide as its label needs (worked out from the letters, so it is the same on the server and in the browser). Its face is a grid of 2px round dots, 3px apart, kept 6px from the frame: 13 rows: 3 dim rows above and below the label and 8 dim columns either side of it, so the words have room to breathe. Every dot is dimmed (9% of the dot color on a light fill, 14% on a dark one).
2. **The letters.** The label is spelled with letters drawn 7 dots tall, one dark column between letters. Letters show as capitals, like a real light board, and accents are dropped ("é" shows as "E"); a character the file has no drawing for is traced from the browser's font. Screen readers hear the label as written, from a hidden text copy. Lit dots are 92% of the dot color; on a dark fill each one also gets a faint glow.
3. **The frame.** A 1px straight border in the dot color hugs the button's edge, with a solid 7px square centred on each corner. The corners and frame are crisp CSS, not drawn on the canvas.
4. **Waking up.** The first time it comes on screen, the dim dots fade up over 520ms, then the label is written in column by column, left to right, each column easing in over 320ms, about a second for the whole label.
5. **Hover.** On a real pointer the dim dots sink slowly (about 320ms) to 30% of their brightness and the lit dots go to full brightness, so only the label stays lit. The frame never moves. Leaving brings them back fast (about 90ms).
6. **Click.** A band of light rolls out across the dots from the spot you pressed at 0.32px per ms. Its front is soft (18px), so each dot lights up gently as it arrives, and its back is short (5px), so the dot goes out fast. Quick clicks overlap, up to three bands. A phone tap sends it from the finger, the keyboard from the middle.
7. **A new label.** When the label changes, the old words switch off in 150ms (fast, accelerating), then the new ones are written in column by column like the first time, while the button eases to its new width over 460ms.
8. **Too long to fit.** If the label is wider than the button (a narrow phone, a long label), it rests on its first letters for 1.6 seconds, then scrolls through one dot every 110ms with a 10 column gap, fading out over 4 columns at each side instead of being cut off.
9. **Timing.** Everything runs on time measured in milliseconds, so it is the same speed on slow phones and fast screens. The canvas loop runs only while something moves. Colors come from CSS variables and are read again when the theme changes, and without a \`color\` the dots pick near black or near white to read on the fill.`;

const USE_IT = `\`\`\`tsx
"use client";
import { useState } from "react";
import { DotBoardButton } from "@/components/ui/dot-board-button";

export function GetStarted() {
  const [sent, setSent] = useState(false);
  return (
    <DotBoardButton onClick={() => setSent(true)}>
      {sent ? "Welcome in" : "Get Impeccable"}
    </DotBoardButton>
  );
}
\`\`\``;

export function installPrompt(tsSource: string) {
  return `# Dot Board button

A 1-file React button from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${ONE_LINE}

## Before you build: one question

Look through this project first: its pages, its hero and header buttons, its "Get started", "Sign up", "Download" or "Copy" buttons. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace or the spots it fits best (for example a hero's main action or a "Copy command" button), with each one's label. Keep that button's label, click handler and form wiring.
  *Why: a dot board reads like a small sign, so it belongs on one action people should notice, with a short label of two or three words.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The square board of dimmed dots with the label lit in dot letters, the straight frame with its four solid corner squares, the label being written in column by column, the dim dots sinking on hover, the band of light on click and the quick switch to a new label are the design. Keep them exactly as in the source, with their sizes and timing. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label, click handler and form wiring. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the dotted card behind the button, its "Get Impeccable" and "Welcome in" labels and the timer that switches back.

${DOT_BOARD_SHARED_BUILD}

## Use it

${USE_IT}

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`). In a form, set \`type="submit"\`.
- The label is its children: plain text reads best. Two or three short words fit; a longer label scrolls. To show a result (like "Copied"), change the children and the board rewrites itself.
- \`className\` and \`style\` go on the button itself. It is 50px tall and sizes itself to the label. For a full-width button pass \`style={{ width: "100%" }}\`: the label stays centred. The corner squares reach 4px past the frame, so leave a little room inside a box with \`overflow: hidden\`.

${DOT_BOARD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a square button with a straight frame and a solid square on each corner, its face a board of dim dots with the label lit in dot capitals. The first time it shows, the label is written in left to right in about a second.
- Hover: the dim dots sink slowly so only the label stays lit, and come back fast when the pointer leaves. The frame never moves. Click: a band of light rolls out across the dots from the spot you pressed. Changing the label switches the old one off fast and writes the new one in.
- It looks right in light and dark mode (check both): dark dots on a white board in light mode, light dots with a faint glow on a near black board in dark mode.
- On a phone, a tap sends the band from your finger, the dots don't stay quiet after the tap, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the label shows at once and a click only brightens the dots for a moment.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/dot-board-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Dot Board button, fitted to your brand

A 1-file React button from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages, its hero and header buttons, its "Get started", "Sign up", "Download" or "Copy" buttons, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace or the spots it fits best (for example a hero's main action or a "Copy command" button), with each one's label.
      *Why: a dot board reads like a small sign, so it belongs on one action people should notice.*
   2. **The colors?** Keep the default (suggested: dark dots on white in light mode, light dots on near black in dark mode), or name which of my existing color variables you'd use for the dots and frame (\`color\`, for example my text color or my primary color) and for the fill (\`background\`, for example my page or card background).
      *Why: the dot color is the label, the frame and the corners at once, so this one choice makes it mine. The dim dots are the same color, faded, so a bright brand color still keeps the board calm.*
   3. **What should it say?** Suggest a label of two or three words from the button it replaces, and, if the action has a result, a second label to switch to after the click (for example "Copy command" then "Copied", or "Join the list" then "You're in"). Or keep one label only (suggested when the click leaves the page).
      *Why: the board writes every new label in, dot by dot, so a short result word after the click is its best moment. Long labels scroll, so short ones read at a glance.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place, the dot and fill colors, the label and the label after the click), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's click handler and form wiring.
- The colors: \`color\` (dots, frame and corners) and \`background\` (the fill), as my theme's CSS variables.
- The words: the button's children, and, if I chose one, the label it switches to after the click (set from the place's own state, like \`{copied ? "Copied" : "Copy command"}\`).

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The square board of dimmed dots with the label lit in dot capitals, the straight frame with its four solid corner squares, the label being written in column by column, the dim dots sinking on hover, the band of light on click and the quick switch to a new label stay exactly as in the source, with their sizes and timing. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the dotted card behind the button, its "Get Impeccable" and "Welcome in" labels and the timer that switches back).

${DOT_BOARD_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { useState } from "react";
import { DotBoardButton } from "@/components/ui/dot-board-button";

// From my brief. Leave out any prop that stays at its default.
export function CopyCommand() {
  const [copied, setCopied] = useState(false);
  return (
    <DotBoardButton
      color="var(--foreground)"      // my theme's variables, not hex
      background="var(--background)"
      onClick={() => {
        navigator.clipboard.writeText("npx shadcn@latest add https://impeccable-ui.com/r/dot-board-button.json");
        setCopied(true);
      }}
    >
      {copied ? "Copied" : "Copy command"}
    </DotBoardButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- If I keep the default colors, leave both props out: the board follows my light and dark mode by itself (a \`.dark\` class or \`data-theme="dark"\` on the page).
- If I set only \`background\`, the dots pick near black or near white to read on it. If I set both, check the dots read on the fill in both themes, and pick variables that change with the theme.
- The frame and its corner squares sit on the button's edge and just past it, on my page, so the dot color must also read on my page background.
- \`className\` and \`style\` go on the button itself (50px tall, as wide as its label). For a full-width button pass \`style={{ width: "100%" }}\`.

${DOT_BOARD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a square button in my fill color with a straight frame and a solid square on each corner in my dot color, its face a board of dim dots with my label lit in dot capitals. The first time it shows, the label is written in left to right in about a second.
- Hover: the dim dots sink slowly so only my label stays lit, and come back fast. The frame never moves. Click: a band of light rolls out across the dots from the spot I pressed. If I chose a second label, the old words switch off fast and the new ones are written in.
- It looks right in light and dark mode (check both): the dots read on the fill, and the frame and corners read on my page.
- On a phone, a tap sends the band from my finger, the dots don't stay quiet after the tap, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, the label shows at once and a click only brightens the dots for a moment.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/dot-board-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
