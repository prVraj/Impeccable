/* ---------- Frost button ----------
 * Install: adds the exact button; asks only where it goes.
 * Blend: asks two short questions, then fits it through the component's own props. */

const ONE_LINE = `A dark button with ice on two of its corners, top right and bottom left: a soft frosted haze, a fine web of frost needles packed into each corner, feathers of frost hanging in off its two edges, a dust of specks and thin cracks fanning out. The button's edge is lit on those two corners and fades out along the sides, so the frost has depth. The ice is quietly alive: it breathes, a few specks glint, and every few seconds one corner creaks and its cracks creep in a few px. Press it and the cracks spread further into the button, the corner nearest the finger the most, landing softly; they stay while it is held and pull back fast on release. The ice never leaves the button: it is drawn inside it, clipped to its shape. In slow and calm, out fast.`;

const FROST_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/frost-button.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the ice is drawn on one small canvas inside the button with the browser's own 2D drawing.
- JavaScript project? Name the file \`frost-button.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/frost-button.tsx\`
- Keep these exports and their names: \`FrostButton\`, \`FrostButtonProps\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`REACH\`, \`REACH_CRACKED\`, \`MAX_SHARE\`, \`CRACKS\`, \`NEEDLES\`, \`FEATHER_GAP\`, \`FEATHER_REACH\`, \`SPECKS\`, \`SPECK_REACH\`, \`RIM_REACH\`, \`RIM_GROW\`, \`RIM_ALPHA\`, \`CRACK_IN_MS\`, \`CRACK_HOLD_MS\`, \`CRACK_OUT_MS\`, \`FAR_SHARE\`, \`BREATHE\`, \`BREATHE_MS\`, \`CREAK_GAP_MS\`, \`CREAK_PX\`, \`CREAK_IN_MS\`, \`CREAK_OUT_MS\`, \`HOVER_PX\`, \`HOVER_IN_MS\`, \`HOVER_OUT_MS\`, \`GLINT_SPEED\`, \`CALM_IN_MS\`, the easing curves \`spread\`, \`settle\` and \`go\`, the ice drawing in \`makeIce\`, \`outline\` and \`drawCorner\`, and the \`CSS\` block with its easing curves. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` nothing grows: the ice at rest stays still and a press softly fades the cracked ice in and out in place. Holding Enter or Space works like a press, from the middle; letting go of the key (or leaving the button) releases it. A click made from code with no press before it cracks the ice and lets it go by itself. Keyboard focus shows a ring. A disabled button is dimmed and its ice is still. Hover draws the ice in a touch only for a real mouse, so it never sticks after a tap. The canvas draws only while the button is on screen and the tab is showing.`;

const FROST_HOW = `## How the ice moves

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **At rest.** A 48px button with 14px corners: a near black fill with a faint top to bottom shade, a very faint light edge, a faint lit line along the top inside and a small shadow. Ice sits on two corners, top right and bottom left, reaching 30px in.
2. **The ice.** Laid out once for the button's size on one canvas inside the button's face, clipped to its rounded shape, so it never reaches the page. Each corner has five layers in a cold white: a soft radial haze; a lit edge, the button's own 1px outline drawn brightest on the corner's curve and fading out along both sides (about twice the ice's reach, with a faint 4px glow under it), so the frost has depth; a web of 95 short frost needles crossing each other, packed tight into the corner; feathers of frost hanging in off the two edges every 2.6 to 5.2px, longest near the corner, each with a barb or two; about 520 specks of frost (dots and tiny scratches) drifting out into a fine dust; and 5 thin cracks that fan out across the corner's quarter, wander a little and branch now and then. Everything fades toward the edge of the ice, so it has no hard rim, and the lit edge grows and shrinks with it. A seeded random makes it the same ice every time for the same size.
3. **Alive at rest.** The ice slowly grows and shrinks by 5% over 5.6 seconds, about one speck in five glints, and each corner creaks every 4.2 to 8.4 seconds: its cracks creep in about 5px over 620ms, then ease back over 1.4 seconds. Crack tips light up while they are growing and dim as they land. A real mouse resting on the button draws the ice in 4px and lifts the face a touch, slowly (500ms) and back fast (160ms); phones get no hover.
4. **In, slow and calm.** It starts on press (pointer down), not on click. The cracks spread from 30px to 56px over 780ms on a curve that travels, then lands softly (\`cubic-bezier(.32, .42, .14, 1)\`), their tips glinting as they grow. The corner nearest the pressed spot spreads fully, the far one about 68% as much. On small buttons the ice never reaches past 34% of the width. Pressing shrinks the face to 97% with the ice inside it, so the ice never pokes out.
5. **Out, fast.** The cracks stay while the button is held, then pull back to rest in 300ms on an accelerating curve (\`cubic-bezier(.4, 0, .9, .6)\`), starting the moment the button is released (listened for on the whole window, so letting go anywhere still counts). After a quick tap they wait until they have fully spread, plus 240ms, so a tap still shows the whole crack.
6. **Timing and color.** Every step runs on the clock, not on frame counts, so it takes the same time on slow phones and fast screens. The ice color is read again on every press and when the theme changes, so a \`frostColor\` from a CSS variable follows light and dark mode.`;

const USE_IT = `\`\`\`tsx
"use client";
import { FrostButton } from "@/components/ui/frost-button";

export function GetStartedAction() {
  return <FrostButton onClick={() => startTour()}>Break the ice</FrostButton>;
}
\`\`\``;

export function installPrompt(tsSource: string) {
  return `# Frost button

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${ONE_LINE}

## Before you build: one question

Look through this project first: its "Get started", "Start", "Try it" and "Join" buttons, its heroes, empty states and dark sections. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 buttons it could replace or the spots it fits best (for example a hero's main action, the first step of an onboarding, or a call to action on a dark section). Keep that button's label and click handler.
  *Why: the ice is a small moment of character, so it belongs on one main action, not on every button.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The near black button with its thin light edge, the ice on the top right and bottom left corners (haze, frost needles, edge feathers, specks and thin branching cracks) with the edge lit toward those corners, its slow breathing and creaks, the cracks spreading further in on press and pulling back fast on release, and the ice staying inside the button are the design. Keep them exactly as in the source, with their sizes, colors and timing. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing button, keep that button's label and click handler. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the dotted card behind the button and its "Break the ice" label (use my own label).

${FROST_SHARED_BUILD}

## Use it

${USE_IT}

- It is a real \`<button>\` and takes every button prop (\`type\`, \`disabled\`, \`aria-*\`). In a form, set \`type="submit"\`.
- The ice cracks by itself on every press and stays spread while it is held; \`onClick\` runs as usual on release, after the crack has started, so it is seen even when the click opens a dialog or a new page at once.
- \`className\` and \`style\` go on the button itself. It is 48px tall with 26px each side. The ice needs no room around it.

${FROST_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a near black button with my label and ice on its top right and bottom left corners that breathes and now and then creaks a few px in. When I press near one corner, the cracks there spread furthest into the button and the other corner's a little less; they stay while I hold and pull back fast when I let go. A quick tap still shows the whole crack, then it lets go. No ice ever shows outside the button, also while it is pressed.
- It looks right in light and dark mode (check both): the button stays dark with a visible edge and the ice reads on it in both.
- On a phone, a tap cracks it from under my finger, nothing changes on hover, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing grows: the ice at rest is still and a press fades the cracked ice in and out in place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/frost-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Frost button, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its "Get started", "Start", "Try it" and "Join" buttons, its heroes, empty states and dark sections, its theme colors (CSS variables, Tailwind theme, shadcn theme) and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 buttons it could replace (a hero's main action, the first step of an onboarding, a call to action on a dark section), keeping that button's label and click handler.
      *Why: the ice is a small moment of character, so it belongs on one main action, not on every button.*
   2. **The colors?** Keep the near black button with cold white ice (suggested), or match my brand: name which of my existing color variables you'd use for the fill, the label and the ice. The fill must stay dark and the ice light.
      *Why: the ice is light drawn on a dark surface; on a light fill it disappears.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of one line per answer (the place, the fill, label and ice colors), plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the button is rendered, keeping that spot's label and click handler.
- The colors: \`color\`, \`textColor\` and \`frostColor\`, as my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The button shape with its thin light edge, the ice on the top right and bottom left corners (haze, frost needles, edge feathers, specks and thin branching cracks) with the edge lit toward those corners, its slow breathing and creaks, the cracks spreading further in on press and pulling back fast on release, and the ice staying inside the button stay exactly as in the source, with their sizes and timing. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the dotted card behind the button and its "Break the ice" label).

${FROST_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { FrostButton } from "@/components/ui/frost-button";

// From my brief. Leave out any prop that stays at its default.
export function GetStartedAction() {
  return (
    <FrostButton
      color="var(--primary)" // my theme's variables, not hex; a dark fill
      textColor="var(--primary-foreground)"
      frostColor="var(--primary-foreground)" // light, so it reads on the dark fill
      onClick={() => startTour()}
    >
      Get started
    </FrostButton>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--primary))\`.
- The fill must be dark in both light and dark mode and the ice light, or the ice can't be seen. If my primary color turns light in dark mode, keep the default fill.
- \`className\` and \`style\` go on the button itself (48px tall). The ice needs no room around it.

${FROST_HOW}

## Check

- It type-checks and the page renders with no console errors.
- At rest it is a button in my fill color with my label and ice in my ice color on its top right and bottom left corners, breathing and now and then creaking a few px in. When I press near one corner, the cracks there spread furthest into the button and the other corner's a little less; they stay while I hold and pull back fast when I let go. A quick tap still shows the whole crack. No ice ever shows outside the button.
- It looks right in light and dark mode (check both): the label reads on the fill and the ice shows on it in both.
- On a phone, a tap cracks it from under my finger, nothing changes on hover, and there is no sideways scroll.
- With \`prefers-reduced-motion: reduce\`, nothing grows: the ice at rest is still and a press fades the cracked ice in and out in place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/frost-button.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
