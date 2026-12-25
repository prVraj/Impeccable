/* ---------- Scan Upload ----------
 * Install: adds the exact component; asks only where it goes.
 * Blend: asks four short questions, then fits it through the component's own props. */

const SCAN_UPLOAD_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/scan-upload.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: the icons are inline SVG, the scan is drawn on two small canvases and the rest is CSS.
- JavaScript project? Name the file \`scan-upload.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/scan-upload.tsx\`
- Keep these exports and their names: \`ScanUpload\`, \`ScanUploadProps\`, \`ScanUploadLabels\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the CSS block, \`INK\`, \`WEAVE\` and the tuning values at the top (\`COME_MS\`, \`BAR_WAIT_MS\`, \`BAR_IN_MS\`, \`HOLD_MS\`, \`SCAN_SHARE\`, \`TURN_MS\`, \`TRAIL_MS\`, \`OPEN_MS\`, \`OUT_MS\`, \`LEAVE_MS\`, \`GAP\`, \`BEAM\`, \`DETAIL\`, \`SOFT\`) exactly as written. They are the design.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` there is no bar and no drifting, the pixels stand still and the picture fades in; a picture from a site that doesn't let its pixels be read gets an even weave instead; the empty field is a real button (Tab, Enter, Space); the buttons on the picture show on hover, on keyboard focus, and always on touch screens; it draws only while it scans, is on screen and the tab is visible; the picked file stays in the browser (an object URL, freed when replaced or removed).`;

const SCAN_UPLOAD_HOW = `## How the scan works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The field.** A square with a dashed line, an icon and two short texts, and no background of its own. The dashed line leaves when a picture comes in. The whole field is one button that opens the file picker, and it takes dropped files. It never changes size: each picture fits inside it in its own shape, not cropped.
2. **The pixels.** The picture is read once into a small grid, one tone for each pixel of the canvas. On a dark page the bright parts of the picture become pixels, on a light page the dark parts do, so it never looks like a negative. Whether a pixel shows is decided by comparing its tone with a fixed 8 x 8 order (\`WEAVE\`), which gives an even weave and no noise. Two slow waves run through the tones, and each pixel fades on and off, so the weave drifts and never flickers. Its color runs from the first color at the top to the second at the bottom.
3. **Coming in.** The pixels gather from the top down in 1 second. After 420ms the bar grows out from its middle above the picture, and it rests a moment before it moves.
4. **The scans.** A glass bar, a little wider than the picture, goes from just above it to just below it and back up, twice (\`scans\`). Each way takes about 1.2 seconds: slow to leave, slow to land. It takes the color of the pixels around it. Each row of pixels it passes lights up and cools down again over 760ms. The picture stays hidden all this time.
5. **The reveal.** Then the bar comes down once more, slower, in 2.2 seconds. Each row knows if the bar has passed it. Then its pixels let go over 420ms, in the same 8 x 8 order, and the real picture comes through in their place. That is tied to time and not to the bar, so it stays soft at any speed. Then the bar leaves in 260ms and \`onDone\` runs. Both canvases are see-through, so whatever is behind the component shows between the pixels.
6. **Waiting for work.** If \`onScan\` gave a promise, the bar keeps scanning the pixels, down and up, until it is done, and only then shows the picture. If the promise fails, the picture stays as pixels and a short note says so.
7. **Buttons.** While it scans there is one: Cancel. After that: Scan again, Replace and Remove, in a dark glass pill in the corner of the picture.

Light or dark is read from the text color around the field, so it switches with the theme with no setup.`;

export function installPrompt(tsSource: string) {
  return `# Scan Upload

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

Drop in an image and it lands as pixels, a glass bar scans them up and down, and then it shows the real picture.

## Before you build: one question

Look through this project first: its forms and screens that take an image, the file inputs it already has, and any code that uploads an image or sends it to an AI model. Then ask me this in one message and wait for my answer:

- **Where should it go?** Suggest the 1–3 image fields that fit best (for example a receipt or document upload, a photo an AI tool reads, or a product photo that takes a moment to process). I can pick one of them or name another.
  *Why: it replaces one image field, and the scan means the most where something really happens to the image after it is picked.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The scan is the design: the drifting weave of pixels made from the picture itself, the glass bar a little wider than the picture, its slow start and slow landing, the picture staying hidden while it scans, and the pixels letting go one by one behind the bar on its last way down. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing file input, keep that input's \`name\` and form wiring. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the row of sample pictures under the field and the scan that starts by itself.

${SCAN_UPLOAD_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { ScanUpload } from "@/components/ui/scan-upload";

export function ReceiptField({ readImage }: { readImage: (file: File) => Promise<void> }) {
  return <ScanUpload name="receipt" onScan={(file) => (file ? readImage(file) : undefined)} />;
}
\`\`\`

- If the place I picked already uploads or processes the image, call that code from \`onScan\` and return its promise, so the bar scans until it is really done. Make it throw (or reject) when it fails. If there is no such code, leave \`onScan\` out: the bar scans twice and shows the picture.
- \`onChange\` gives the picked \`File\`, or \`null\` after Remove or Cancel. With \`name\`, a normal form sends the file too.
- If there is a current image, pass its URL as \`defaultSrc\`; it shows without a scan. To scan a picture from a link, pass it as \`src\`.
- It reads light or dark mode from its parent's text color, so place it where my normal text color applies. It is full width up to 420px; size it with \`className\` or \`style\`.

${SCAN_UPLOAD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- Clicking the empty field opens the file picker. Dropping or picking an image shows it as drifting pixels, a bar comes in above it and goes down and up twice while the picture stays hidden, and then it comes down once more and the real picture comes through behind it. If \`onScan\` takes longer, the bar keeps scanning until it is done. Scan again, Replace, Remove and Cancel work. A file that isn't an image, or is over 10 MB, shows a note for 4 seconds and nothing else changes.
- It looks right in light and dark mode (check both): dark parts of the picture are inked on a light page, bright parts shine on a dark page.
- It stays smooth on a phone and works with a finger: tapping opens the photo picker, and the buttons are visible without hovering once a scan is done.
- With \`prefers-reduced-motion: reduce\`, there is no bar: the pixels stand still and the picture fades in.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/scan-upload.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Scan Upload, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

Drop in an image and it lands as pixels, a glass bar scans them up and down, and then it shows the real picture. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: the forms and screens that take an image, any code that uploads an image or sends it to an AI model, the way it writes short UI text, and its theme: color variables, radius tokens, Tailwind or shadcn theme, light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go?** Suggest the 1–3 image fields that fit best (a receipt or document upload, a photo an AI tool reads, a product photo).
      *Why: it replaces one image field, and the scan means the most where something really happens to the image.*
   2. **What should the scan wait for?** The upload or AI call you found (name it; suggested if there is one), or nothing, so the bar scans twice and shows the picture (suggested if there isn't).
      *Why: with real work behind it the bar keeps scanning until the work is done, so it tells the truth instead of being a show.*
   3. **Colors?** Keep violet to sky blue, or match my brand (suggested if my project has a theme). If you suggest brand colors, name which two of my existing color variables you'd use for the top and the bottom of the picture.
      *Why: before the scan the picture is drawn in only these two colors, so they are what makes it feel like mine.*
   4. **The words?** Keep "Drop an image to scan" and the size line (suggested), or text in my product's voice for the empty field and the notes. Also the size limit: keep 10 MB, or match my upload limit.
      *Why: the empty field is the only text people read before they pick, so it should say what they get.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief: one line for the place, the work it waits for, the colors, and the words and limit, plus "Everything else is kept as designed." Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: where the component is rendered, and \`name\`, \`onChange\` and \`defaultSrc\` to wire it to my form.
- The work it waits for: \`onScan\` and \`onDone\`, and \`scans\` if I ask for more or fewer.
- The colors: \`colors\`, as my theme variables. If my corners differ, \`radius\` as my token.
- The words and limit: \`title\`, \`hint\`, \`labels\` and \`maxSize\`.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The scan is the design: the drifting weave of pixels made from the picture itself, the glass bar a little wider than the picture, its slow start and slow landing, the picture staying hidden while it scans, and the pixels letting go one by one behind the bar on its last way down. Keep them exactly as in the source. If something doesn't fit my product, tell me instead of changing it.
- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (the row of sample pictures under the field and the scan that starts by itself).

${SCAN_UPLOAD_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { ScanUpload } from "@/components/ui/scan-upload";

// From my brief. Leave out any prop that stays at its default.
export function ReceiptField({ readImage }: { readImage: (file: File) => Promise<void> }) {
  return (
    <ScanUpload
      name="receipt"
      onScan={(file) => (file ? readImage(file) : undefined)} // return the promise
      colors={["var(--primary)", "var(--chart-2)"]} // my variables, top and bottom
      title="Add your receipt"
      labels={{ scanError: "We couldn't read that one. Try a sharper photo." }}
      maxSize={5 * 1024 * 1024}
    />
  );
}
\`\`\`

- Read the colors from my theme (CSS variables, or the variables behind my Tailwind or shadcn theme). Never write a hex code for them.
- If a color variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- The field has no background, so the pixels sit right on my page. Pick two \`colors\` that both stand out from it in light and in dark mode; if one doesn't, tell me and suggest another of my variables.
- \`onScan\` must return the promise and reject when the work fails. Don't add a made-up delay.
- It reads light or dark mode from its parent's text color. It is full width up to 420px; size it with \`className\` or \`style\`.

${SCAN_UPLOAD_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My colors and words show. Dropping or picking an image shows it as drifting pixels in my two colors, a bar comes in above it and goes down and up twice while the picture stays hidden, and then it comes down once more and the real picture comes through behind it. The bar keeps scanning until the work I chose is done, and a failed one shows my note. Scan again, Replace, Remove and Cancel work. A wrong file, or one over my limit, shows my note for 4 seconds and nothing else changes.
- It looks right in light and dark mode (check both): the pixels and the bar stand out from the page on both.
- It stays smooth on a phone and works with a finger: tapping opens the photo picker, and the buttons are visible without hovering once a scan is done.
- With \`prefers-reduced-motion: reduce\`, there is no bar: the pixels stand still and the picture fades in.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/scan-upload.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
