/* ---------- Satellite Gallery ----------
 * Install: adds the exact gallery; asks only where it goes and which pictures it shows.
 * Blend: asks three short questions, then fits it through the component's own props. */

const SATELLITE_ONE_LINE = `A small pile of pictures. Point at it (or tap it on a phone) and it opens into an orbit in 3D: one picture stays big in the middle and the others circle slowly around it, big and clear in front, small and paler behind. They never cover the middle picture or each other. I can drag to turn the orbit, flick to throw it, and click a picture to bring it to the middle. When the pointer leaves, the pile gathers again.`;

const SATELLITE_LOCKED = `The pile, the way it opens and gathers, the clockwise orbit with its depth, the middle picture that is never covered, the space between the pictures, and the way two pictures trade places are the design. Keep them exactly as in the source.`;

const SATELLITE_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/satellite-gallery.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: it moves plain buttons and \`<img>\`s with CSS transforms, and its few styles sit in a \`<style>\` tag inside the file.
- JavaScript project? Name the file \`satellite-gallery.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/satellite-gallery.tsx\`
- Keep these exports and their names: \`SatelliteGallery\` (also the default export), \`SatelliteGalleryProps\`, \`SatelliteImage\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`OPEN_MS\`, \`OPEN_STAGGER\`, \`CLOSE_MS\`, \`SWAP_MS\`, \`LEAVE_MS\`, \`BOW\`, \`SPEED\`, \`HOVER_SLOW\`, \`SETTLE\`, \`THROW_MAX\`, \`DRAG_START\`, \`KEY_EASE\`, \`ASPECT\`, \`DEPTH\`, \`SQUARE\`, \`SIZES\`, \`CLEAR\`, \`APART\`, \`EDGE\`, \`TURN\`, \`FADE\`, \`LIFT\`, \`LEAN\`, \`SWAY\`, \`PILE\`, \`STEPS\`, both easing functions and the \`CSS\` block. They are the design and its timing.
- Keep \`tryOrbit\` and \`planOrbit\` as written: they measure the box and find the biggest pictures that never touch. Don't replace them with fixed sizes.
- Keep the picture rules: every \`<img>\` has \`draggable={false}\`, and the CSS turns off selecting and the long-press menu, so dragging never selects or pulls out a picture.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` the pictures are in place at once and nothing turns by itself, but it still opens, picks and drags. Every picture is a real button named by its \`alt\`: Tab opens the pile, the arrow keys turn it, Enter picks, Esc closes. It only draws while it is on screen and the tab is visible. A picture that fails to load keeps a soft placeholder.`;

const SATELLITE_HOW = `## How the gallery works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The pile.** Closed, the pictures lie on top of each other, with the edges of four of them showing behind the top one. Nothing runs.
2. **Opening.** A mouse over the pile, a tap or keyboard focus opens it. Each picture leaves the pile 34ms after the one before and takes 1.25 seconds to its place, on a path that bends clockwise. It starts softly and lands softly. They come out from behind the middle picture, which stays where it is.
3. **The orbit.** The path is a circle seen from a little above: the front is lower and nearer, the back higher and further away. Front pictures are drawn 1.43 times bigger, back ones 0.77 times. Back ones fade up to half into the page color, and pictures at the sides turn up to 34 degrees away, like on the outside of a globe. That is where the depth comes from.
4. **Never touching.** When the box gets its size, \`planOrbit\` tries middle picture sizes from big to small, with ten sizes for the others, and \`tryOrbit\` turns each orbit once all the way round and measures. It only keeps one where at least 9px stay free around the middle picture and 7px between neighbours, also for a picture that has grown under the pointer. Pictures are spread by picture sizes along the path, not by degrees, so the space between them stays even.
5. **The turn.** It turns clockwise at \`speed\` degrees a second (12 by default, one turn in 30 seconds). Pointing at a circling picture slows it to 12% and brings that picture 7% closer.
6. **The middle picture.** It is always on top and always whole. It leans up to 9 degrees toward the pointer with a soft shine, and sways a little when there is no pointer.
7. **Trading places.** Click a circling picture and it flies to the middle in 0.95 seconds while the old middle one goes to the empty place, each bending round the other. The old one goes under everything on its way out.
8. **The hand.** A press becomes a drag after 5px. Grab the orbit anywhere and it turns with the hand; on the middle picture, dragging sideways moves the front ones. A flick throws it and it eases back to its own pace, turning the way it was thrown. On a phone, an up-and-down swipe scrolls the page.
9. **Closing.** When the pointer has been away for 160ms, or after a tap outside, a tap on the middle picture or Esc, all pictures gather in 0.44 seconds, quicker than they came.
10. **Colors.** It has no background and no words. The fade takes \`--background\` (or \`--bg\`), and the thin edge, the focus ring and the placeholders take the text color around it, so it follows light and dark mode.`;

const SATELLITE_CHECK_TAIL = `- It looks right in light and dark mode (check both): the back pictures fade into my page color, and the focus ring shows on each.
- It works with a finger on a phone: a tap opens it, a sideways swipe turns it, a tap on a picture brings it to the middle, an up-and-down swipe scrolls the page, and nothing scrolls sideways.
- With \`prefers-reduced-motion: reduce\`, the pictures are in place at once and nothing turns by itself. Opening, picking and dragging still work.
- Nothing else on the site looks or behaves differently.`;

export function installPrompt(tsSource: string) {
  return `# Satellite Gallery

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${SATELLITE_ONE_LINE}

## Before you build: one question

Look through this project first: pages that show a person, a team, work or products (an about page, a portfolio, a launch page), any avatar, photo grid or slider it already has, and where its pictures live. Then ask me this in one message and wait for my answer:

- **Where should it go, and which pictures does it show?** Suggest the 1–3 spots it fits best from my code. For each one, name the 7–10 pictures you would use and which one starts in the middle. I can pick one or name another.
  *Why: one picture leads and the others follow it, so it belongs where one face, project or product is the main thing.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

${SATELLITE_LOCKED} If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing picture or gallery there, keep that spot's data and remove only the old one. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: its nine pictures, the card around it, and the home page's TV, where it opens by itself.

${SATELLITE_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { SatelliteGallery, type SatelliteImage } from "@/components/ui/satellite-gallery";

const photos: SatelliteImage[] = [
  { src: "/about/portrait.webp", alt: "Me at my desk, laughing" }, // the first one starts in the middle
  { src: "/about/studio.webp", alt: "Our studio on a rainy morning" },
  { src: "/about/tennis.webp", alt: "A tennis court at sunset" },
  // 7 to 10 pictures work best
];

export function About() {
  return <SatelliteGallery images={photos} height={520} aria-label="Photos of me" />;
}
\`\`\`

- Use 7 to 10 pictures with real \`alt\` text. Tall ones (about 3 by 4) fit best: each is cropped to the middle to fill its card. Keep each file small (about 600px wide, WebP).
- Pictures from another domain must be allowed by the project's Content-Security-Policy (\`img-src\`), or they stay as placeholders.
- Give it a height (\`height\`, default 520px) and as much width as the spot has: the wider the box, the wider the orbit. Don't put it in a parent that cuts off its shadows.

${SATELLITE_HOW}

## Check

- It type-checks and the page renders with no console errors.
- The pictures wait in a pile. Pointing at it opens the orbit in a little over a second, and it turns slowly clockwise. At every moment the middle picture is whole and no two circling pictures touch. Dragging turns it, clicking a picture trades it with the middle one, and moving away gathers the pile.
${SATELLITE_CHECK_TAIL}
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/satellite-gallery.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Satellite Gallery, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${SATELLITE_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: pages that show a person, a team, work or products, any avatar, photo grid or slider it already has, where its pictures live, its corner radius tokens, and its theme (CSS variables, Tailwind theme, shadcn theme, light and dark mode).
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and which pictures does it show?** Suggest the 1–3 spots it fits best, naming the 7–10 pictures you'd use and which one starts in the middle.
      *Why: one picture leads and the others follow it, so it belongs where one face, project or product is the main thing.*
   2. **When does it open?** On hover or tap (suggested), or always open (for a hero or a showcase that should move from the start).
      *Why: a pile that opens is a small surprise in a calm page; an open orbit is the show itself.*
   3. **The pace and corners?** One slow turn in 30 seconds with 16px corners (suggested), a calmer turn (speed 6) with my theme's corner radius, or still until someone drags it (0).
      *Why: the pace sets the mood of the section, and the corners make the pictures match my other cards.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief: one line for the place and pictures, one for when it opens, one for the pace and corners, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and pictures: where the component is rendered, its \`height\` and \`aria-label\`, \`images\` (each \`src\` and \`alt\`), and \`active\` and \`onChange\` if the spot has a caption or list to tie it to.
- When it opens: leave \`open\` out, or set it to \`true\`.
- The pace and corners: \`speed\` (degrees a second, default 12) and \`radius\` (px, default 16).

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- ${SATELLITE_LOCKED} If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (its nine pictures, the card around it and the home page's TV, where it opens by itself).

${SATELLITE_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { SatelliteGallery, type SatelliteImage } from "@/components/ui/satellite-gallery";

// From my brief. Leave out any prop that stays at its default.
export function Team({ people }: { people: { photo: string; name: string }[] }) {
  const images: SatelliteImage[] = people.map((p) => ({ src: p.photo, alt: p.name }));
  return (
    <SatelliteGallery
      images={images}
      open // always open; leave it out to open on hover or tap
      speed={6}
      radius={12} // my theme's radius in px
      height={520}
      aria-label="Our team"
      className="text-foreground" // the thin edge and focus ring take this text color
    />
  );
}
\`\`\`

- The back pictures fade into \`--background\` (or \`--bg\`). If my page color has another name, or the gallery sits on a card, set it on the gallery: \`style={{ ["--background" as string]: "var(--card)" }}\`. Never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- \`radius\` is a number of pixels: read my theme's radius token and use its pixel value.
- Pictures from another domain must be allowed by my Content-Security-Policy (\`img-src\`). Keep each file small (about 600px wide, WebP).

${SATELLITE_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My pictures show, with my corners and at my pace, and it opens when I chose. At every moment the middle picture is whole and no two circling pictures touch. Dragging turns the orbit, clicking a picture trades it with the middle one, and (unless it is always open) moving away gathers the pile.
${SATELLITE_CHECK_TAIL}
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/satellite-gallery.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
