/* ---------- Section Rail ----------
 * Install: adds the exact rail; asks only which page it goes on.
 * Blend: asks four short questions, then fits it through the component's own props. */

const RAIL_ONE_LINE = `A long scrolling page that always shows where you are. Every section's name waits in a small gray list at the bottom right. When a section reaches the top, its name rises from the list and grows, letter by letter, into a big title at the top right, while the title before it eases down to the small gray size and sits above it. Scrolling back up plays it in reverse, quicker. A click on any gray name glides the page to that section. A thin ruler at the right edge has fine ticks, a numbered mark where each section starts, and a line that runs down with you reading 02/05. Black and white only, in the text color.`;

const RAIL_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/section-rail.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: script only decides where each name belongs, and every move is a CSS transition on transform and opacity, so the browser runs it smoothly. Its styles sit in a \`<style>\` tag inside the file.
- JavaScript project? Name the file \`section-rail.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/section-rail.tsx\`
- Keep these exports and their names: \`SectionRail\`, \`SectionRailProps\` and \`SectionRailSection\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`GROW_MS\`, \`GROW_EASE\`, \`STAGGER_MS\`, \`SETTLE_MS\`, \`BACK_MS\`, \`BACK_EASE\`, \`BACK_STAGGER_MS\`, \`GLIDE_MIN\`, \`GLIDE_MAX\`, \`GLIDE_PER_PX\`, \`TOP_AT\`, \`GIVE\`, \`TONE\`, \`LIT_IN_MS\`, \`LIT_OUT_MS\`, \`FADE_MS\`, \`TICK\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` nothing moves: each name fades out and back in at its new place. Every section gets its title as a hidden heading for screen readers; the moving letters are hidden from them. Pointing at a name only lights it on devices with a mouse.`;

const RAIL_HOW = `## How the rail works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **Two places.** Every name is either in the small gray list at the bottom right (its section has not reached the top yet) or at the top right (it has). Both sit on solid bands in the background color with a hairline edge (no shadow), so the page's own text never runs under them; the bottom band eases down as names leave it. The newest section at the top is the big, full-strength title; the \`keep\` titles before it sit above, small and gray; older ones fade away.
2. **When it moves.** A name goes to the top when its section's top reaches the top of the view, with 10px of give so it never flickers between the two.
3. **The growth.** The name rises from the list and grows to the big title in 1.4 seconds: it starts softly, never jumps, and settles with a long, gentle landing. Its letters start 32ms apart, left to right, so the word grows like a soft wave.
4. **The title before it.** At the same time, it eases down to the small gray size in 1.1 seconds, all letters together.
5. **Going back.** Scrolling up reverses every move, a little quicker (0.6 seconds, 14ms apart). A move that is interrupted turns back from wherever it is, with no jump.
6. **The ruler.** A tick every 16px, a longer one every fifth, a numbered mark where each section starts, and a line that runs down with the scroll and reads which section you are in, like 02/05.
7. **Clicks.** Every name in the bottom list and the top list can be clicked to glide the page to its section, in 0.9 to 1.7 seconds depending on the distance, eased at both ends. A wheel, touch or key from the visitor stops the glide at once. A name you point at with a mouse turns full strength.`;

const RAIL_LOCKED = `The two places, the name growing letter by letter into the big title, the title before it easing down to small and gray, the quicker reverse, the ruler with its section marks and reading, black and white only, and their timing and easing`;

const RAIL_DEMO_PARTS = `the five demo sections about Impeccable UI (their paragraphs and the Browse components button), the card around the preview and the home page's TV`;

export function installPrompt(tsSource: string) {
  return `# Section Rail

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, on the one page I choose, and change nothing else.

${RAIL_ONE_LINE}

## Before you build: one question

Look through this project first: its long pages (landing page, about, a story or case study, docs), how each is split into sections, and the heading each section already has. Then ask me this in one message and wait for my answer:

- **Which page should it wrap?** Suggest the 1–3 long pages in my code it fits best, the sections it would show on each, and the short name (one or two words) you'd give each section from its heading. I can pick one or name another.
  *Why: the rail only helps on a page long enough to get lost in, and the names are what people will read.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

${RAIL_LOCKED}, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and wrap the sections of the one page I picked: move each section's existing content into \`content\` without changing it. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: ${RAIL_DEMO_PARTS}.

${RAIL_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { SectionRail } from "@/components/ui/section-rail";

export function Story() {
  return (
    <SectionRail
      sections={[
        { title: "Intro", content: <Intro /> },
        { title: "Features", content: <Features /> },
        { title: "Pricing", content: <Pricing />, id: "pricing" },
      ]}
    />
  );
}
\`\`\`

- \`sections\` are the page's parts, top to bottom: a short \`title\` (shown in capitals) and the \`content\`. Add \`id\` to keep an existing #link working.
- Leave out \`height\` on a page, so it follows the page scroll. Give it a \`height\` (like \`560\` or \`"70vh"\`) only to make it its own scroll box.
- \`keep\` is how many earlier titles stay above the current one (2). \`ruler={false}\` hides the ruler.
- It takes its colors from \`--foreground\` and \`--background\` (or \`--fg\` and \`--bg\`), so it follows light and dark mode. Leave the right edge free: the ruler takes about 40px on a phone and 52px on wider screens.
- The last section is given at least one screen of height, so its name can reach the top.

${RAIL_HOW}

## Check

- It type-checks and the page renders with no console errors.
- Scrolling down, each name rises from the bottom list and grows letter by letter into the big title when its section reaches the top, with the earlier titles small and gray above it. Scrolling up plays it back, quicker.
- Clicking a gray name glides the page to that section.
- It looks right in light and dark mode (check both), black and white only.
- It fits on a phone without scrolling sideways, the titles fit, and the motion stays smooth.
- With \`prefers-reduced-motion: reduce\`, names only fade from place to place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, the page and the section names, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/section-rail.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Section Rail, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes on the one page I choose, and nothing else changes.

${RAIL_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its long pages (landing page, about, a story or case study, docs), how each is split into sections, the heading each section already has, its type scale and fonts, and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Which page should it wrap?** Suggest the 1–3 long pages in my code it fits best and the sections it would show on each.
      *Why: the rail only helps on a page long enough to get lost in.*
   2. **The names?** Suggest a short name (one or two words) for each section, taken from its heading.
      *Why: the names grow into a big title at the top, so short words read best.*
   3. **The type?** Keep the font around it (suggested), or name which of my existing fonts you'd use for the names, like my display or heading font.
      *Why: the big title is the loudest text on the page, so it should sound like my headings.*
   4. **Earlier titles?** Keep the last 2 above the current one (suggested), only 1, or 3.
      *Why: more history helps on long pages but takes room at the top.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 5 lines: the page, the names, the type, the earlier titles kept, and "everything else is kept as designed". Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The page and the sections: which page is wrapped, the \`sections\` (their \`title\`, \`content\` and \`id\`), and \`aria-label\` if it has a height.
- The type: the font family through \`className\` or \`style\` on the outer box (sizes, weight and capitals stay as designed).
- The earlier titles: \`keep\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- ${RAIL_LOCKED}, stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the page I picked, no restyling, and none of the website's demo parts (${RAIL_DEMO_PARTS}).

${RAIL_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { SectionRail } from "@/components/ui/section-rail";

// From my brief. Leave out any prop that stays at its default.
export function Story() {
  return (
    <SectionRail
      keep={1}
      className="font-display" // my existing heading font
      sections={[
        { title: "Intro", content: <Intro /> },
        { title: "Work", content: <Work /> },
        { title: "Contact", content: <Contact />, id: "contact" },
      ]}
    />
  );
}
\`\`\`

- Colors come from my theme's \`--foreground\` and \`--background\` (or \`--fg\` and \`--bg\`). If my theme uses other names, set those two variables on the outer box from my existing variables; never copy hex values, and keep it black and white.
- Leave the right edge free: the ruler takes about 40px on a phone and 52px on wider screens.

${RAIL_HOW}

## Check

- It type-checks and the page renders with no console errors.
- It shows my sections with the names, font and earlier titles I chose. Scrolling down, each name rises and grows letter by letter into the big title when its section reaches the top. Scrolling up plays it back, quicker.
- Clicking a gray name glides the page to that section.
- It looks right in light and dark mode (check both), black and white only.
- It fits on a phone without scrolling sideways, the titles fit, and the motion stays smooth.
- With \`prefers-reduced-motion: reduce\`, names only fade from place to place.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/section-rail.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
