/* ---------- Halo Story ----------
 * Install: adds the exact story; asks only which page it goes on (and which pictures and lines, if none are found).
 * Blend: asks four short questions, then fits it through the component's own props. */

const HALO_ONE_LINE = `A short story told by scrolling, with pictures as the cast. One line of words sits in the middle of the screen while the pictures move around it in six scenes: pictures join a halo (a ring) around the first line one by one, always turning clockwise; the halo fills up, still turning; it stretches into two long rows, one above the words running right and one below running left, the same clockwise flow; the rows fade to gray and run off the sides; a quiet line on its own; then three big pictures rise from below in full color for the last line. Each line arrives word by word. The pictures follow the scroll softly, easing toward where you scrolled, so nothing ever snaps.`;

const HALO_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/halo-story.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: one small loop reads the scroll and places every picture with transform and opacity only, and every word arrives with a CSS transition. Its styles sit in a \`<style>\` tag inside the file.
- JavaScript project? Name the file \`halo-story.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/halo-story.tsx\`
- Keep these exports and their names: \`HaloStory\`, \`HaloStoryProps\` and \`HaloStoryImage\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`JOIN\`, \`JOIN_EACH\`, \`TURN_DEG\`, \`OPEN\`, \`OPEN_EACH\`, \`GRAY_AT\`, \`LEAVE\`, \`FINALE\`, \`LINE_AT\`, \`SOFTEN\`, \`SOFTEN_TOUCH\`, \`WORD_IN_MS\`, \`WORD_GAP_MS\`, \`WORD_WAIT_MS\`, \`WORD_OUT_MS\`, \`GRAY_IN_MS\`, \`GRAY_OUT_MS\`, \`FADE_MS\`, \`IN_EASE\`, \`OUT_EASE\`, \`SHAPES\`, \`GLIDE_DEG\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` nothing travels: each scene fades in at its place in 0.22 seconds and the words only fade. The lines are also given to screen readers as a plain list; the moving words are hidden from them. Pictures can't be selected or dragged, and a picture that fails to load simply leaves its place.`;

const HALO_HOW = `## How the story works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The stage.** A tall track (\`length\` screens of scroll, 7 by default) with a stage pinned to the screen inside it. Without \`height\` it pins to the browser window while the page scrolls past; with \`height\` it is its own scroll box. Scroll position becomes a number from 0 (start) to 1 (end), and every scene has its place on that line.
2. **Soft follow.** The pictures don't jump with each wheel step: the story eases toward where you scrolled (about 0.16 seconds behind on a wheel or trackpad, 0.07 on touch, which is already smooth). This is what keeps it from feeling jerky.
3. **One way only.** Every picture moves clockwise from the moment it appears until it leaves. Nothing ever turns back; this is the heart of the design.
4. **Halo (0.01 to 0.59).** Pictures join an oval ring around the words one at a time, spread evenly round it: a few at first, then more and more. Each grows in from small while gliding forward with the ring, with a long, soft landing. The ring turns clockwise the whole time, 150 degrees in all.
5. **Rows (0.43 to 0.78).** The ring stretches into one long loop, like a conveyor belt: the top half becomes a row above the words running right, the bottom half a row below running left, and the loop turns round off screen at both ends. Pictures at the top and bottom of the ring flatten in first, the ones at the sides follow, each heading further along the way it was already going. As the fourth line arrives (0.63) the rows fade to gray over 1.6 seconds (and back to color in 0.5 when you scroll up). Then they run off the sides the same way, quickly (0.71 to 0.78), fading at the edges with a mask, never a hard cut.
6. **Quiet, then finale (0.78 to 0.98).** A line on its own. Then three big pictures rise from below in full color: the middle one first, the side ones fanning out from behind it and turning toward you, while the words move up to make room. The bottom edge fades with a mask.
7. **Words.** Each scene has its line. A new line arrives word by word: each word rises, turns upright and comes into focus in 1.1 seconds, 55ms apart, after the old line has left in a quarter of a second. Arriving is slow and calm, leaving is quick.
8. **Sizes.** Card size, the ring, the rows and the finale are measured from the stage, so it works from a phone to a wide screen. On a phone there is nothing to hover; touch scrolling plays the same story.`;

const HALO_LOCKED = `The six scenes and their order, the soft follow, the halo that only ever turns clockwise, the conveyor of two rows (top runs right, bottom runs left) that fade to gray, the three big pictures rising for the finale, the word-by-word lines, the masked edges, and their timing and easing`;

const HALO_DEMO_PARTS = `the 28 demo photos and three finale photos, the six demo lines about Impeccable UI, the card around the preview and the home page's TV`;

export function installPrompt(tsSource: string) {
  return `# Halo Story

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, on the one page I choose, and change nothing else.

${HALO_ONE_LINE}

## Before you build: one question

Look through this project first: its pages with room for a story (landing page, about, a launch or case study page), where a full-screen moment would sit between existing sections, and the pictures it already has (product shots, team photos, work samples). Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 places in my code it fits best (the page, and between which two sections), and the 12 to 28 pictures you'd use from my project. If you found too few pictures, say so and I'll give you some.
  *Why: it is a whole-screen moment, so it needs a page people scroll through, and the pictures are what people will remember.*

Ask nothing else. If I say *skip*, use the best suggestion. Use the six lines from my project's own copy if they fit; otherwise use simple placeholder lines and tell me where to change them.

## Keep it as it is

${HALO_LOCKED}, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and place it once, in the spot I picked. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: ${HALO_DEMO_PARTS}.
- Shrink every picture before use (about 420px on the long side for the ring, 760px for the three big ones, WebP if the project can), so the page stays fast.

${HALO_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { HaloStory } from "@/components/ui/halo-story";

const pictures = [
  { src: "/story/01.webp", alt: "Our first launch day" },
  { src: "/story/02.webp", alt: "The studio at night" },
  // ...12 to 28 pictures read best
];

export function Story() {
  return (
    <HaloStory
      images={pictures}
      lines={[
        "Every day, the web gets more screens,",
        "made faster than ever before.",
        "Pages pile up, one after another,",
        "but few of them feel alive.",
        "We make the parts that do.",
        "Let's make something for Humans once again.",
      ]}
    />
  );
}
\`\`\`

- \`images\` are the pictures for the halo and the rows, each with a real \`alt\`. 12 to 28 read best; fewer are repeated to close the ring. Each is cropped to its card.
- \`lines\` has one line per scene, in order: the first pictures, the full halo, the rows, the gray rows, the quiet moment and the finale. Under 50 letters each reads best.
- \`finale\` is the three big pictures at the end (left, middle, right). Leave it out to use the first three images. Portrait pictures fit best.
- Leave out \`height\` on a page, so it pins to the screen while the page scrolls past it. Give it a \`height\` (like \`600\` or \`"80vh"\`) only to make it its own scroll box.
- \`length\` is how many screens of scroll the story takes (7). \`radius\` is the corner radius of the small pictures (10).
- It takes its colors from \`--foreground\` and \`--background\` (or \`--fg\` and \`--bg\`), so it follows light and dark mode.

${HALO_HOW}

## Check

- It type-checks and the page renders with no console errors.
- Scrolling down plays all six scenes in order: the halo filling up as it turns clockwise, the two rows (top runs right, bottom runs left), the gray rows running off, the quiet line, and the three big pictures. Scrolling up plays it back. Nothing jumps or snaps on a mouse wheel.
- Every line arrives word by word, and the old one leaves quickly first.
- Pictures leaving a side fade out; none is cut off with a hard edge.
- It looks right in light and dark mode (check both).
- It fits on a phone without scrolling sideways, the words stay inside the halo, and touch scrolling stays smooth.
- With \`prefers-reduced-motion: reduce\`, each scene only fades in at its place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it went, the pictures and lines you used, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/halo-story.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Halo Story, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${HALO_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages with room for a story (landing page, about, a launch or case study page), the pictures it already has, its voice in headlines, its fonts and type scale, and its theme (CSS variables, Tailwind theme, shadcn theme, light and dark mode).
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 places in my code it fits best: the page, and between which two sections.
      *Why: it is a whole-screen moment, so it needs a page people scroll through.*
   2. **Which pictures?** Suggest 12 to 28 from my project for the halo and the rows, and three for the finale (portrait ones fit best). If you found too few, say so and I'll give you some.
      *Why: the pictures are the whole cast; the finale three are what people remember last.*
   3. **The six lines?** Suggest six short lines in my product's own voice, one per scene: the first pictures, the full halo, the rows, the gray rows, the quiet moment and the finale. They should read as one sentence-by-sentence story.
      *Why: the words are the only thing that stays on screen the whole time, so they carry the story.*
   4. **How long should it run?** 7 screens of scroll (suggested, calm), 5 (quicker), or 9 (slower, more time on each scene).
      *Why: a shorter story suits a busy page; a longer one gives each scene time to breathe.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 5 lines: the place, the pictures, the six lines, the length, and "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where \`<HaloStory>\` goes, and \`height\` only if it should be its own scroll box.
- The pictures: \`images\` and \`finale\`, each with a real \`alt\`.
- The words: \`lines\`, and the font family through \`className\` or \`style\` on the outer box (my heading font).
- The length: \`length\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- ${HALO_LOCKED}, stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the page I picked, no restyling, and none of the website's demo parts (${HALO_DEMO_PARTS}).

${HALO_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { HaloStory } from "@/components/ui/halo-story";
import { storyPictures, finalePictures } from "./story-pictures"; // from my brief, with real alt text

// From my brief. Leave out any prop that stays at its default.
export function Story() {
  return (
    <HaloStory
      images={storyPictures}
      finale={finalePictures}
      lines={[
        "My first line,",
        "my second line.",
        "My third line,",
        "my fourth line.",
        "My fifth line.",
        "My last line.",
      ]}
      length={5}
      className="font-display" // my existing heading font
    />
  );
}
\`\`\`

- Colors come from my theme's \`--foreground\` and \`--background\` (or \`--fg\` and \`--bg\`). If my theme uses other names, set those two variables on the outer box from my existing variables; never copy hex values.
- Shrink every picture before use (about 420px on the long side for the ring, 760px for the three big ones, WebP if the project can), so the page stays fast.

${HALO_HOW}

## Check

- It type-checks and the page renders with no console errors.
- It shows my pictures, my six lines and my font, in the place I chose, over the length I chose. Scrolling down plays all six scenes in order, scrolling up plays them back, and nothing jumps or snaps on a mouse wheel.
- Every line arrives word by word, and the old one leaves quickly first.
- Pictures leaving a side fade out; none is cut off with a hard edge.
- It looks right in light and dark mode (check both).
- It fits on a phone without scrolling sideways, the words stay inside the halo, and touch scrolling stays smooth.
- With \`prefers-reduced-motion: reduce\`, each scene only fades in at its place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/halo-story.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
