/* ---------- Emoji Hero ----------
 * A section (a hero whose headline letters turn into emojis or pictures).
 * Install: adds the exact section; asks where it goes and, always, whether to use my own pictures or emojis.
 * Blend: asks four short questions, then fits it through the section's own props. */

const EMOJI_HERO_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/emoji-hero.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 18 or 19 with TypeScript. No other packages: every animation is CSS and the emojis are plain text.
- JavaScript project? Name the file \`emoji-hero.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/emoji-hero.tsx\`
- Keep these exports and their names: \`EmojiHero\`, \`EmojiHeroProps\`, \`EMOJI_HERO_EMOJIS\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless. A page that renders it can stay a server component; only the section itself is client code.
- Keep the CSS block and the tuning values at the top (\`START\`, \`STEP\`, \`HOLD\`, \`TAP\`) exactly as written. They are the design: the opening starts 450ms after the hero comes on screen, a new letter turns every 240ms, each holds its emoji for 950ms, and a tapped letter on a phone holds for 950ms. An emoji grows in over 560ms with a tiny overshoot and a random tilt of up to 9 degrees, and leaves in under 200ms.
- Keep the letters as plain inline text with the emoji laid over them (\`position: absolute\`), never as boxes that change width. That is why the line never moves under the pointer and nothing on the page is pushed.
- Keep the colors as theme variables: the text reads \`--foreground\` and \`--background\` (or \`--fg\` and \`--bg\`). Never swap them for fixed hex values.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` there is no opening and a letter simply fades to its emoji; on touch screens there is no hover, a tap turns a letter for a moment instead; screen readers read the headline once as plain text (the letters and emojis are hidden from them); the opening runs only once the hero is on screen and the tab is open.`;

const EMOJI_HERO_HOW = `## How the hero works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **Letters.** The headline (\`title\`, "\\n" for a new line) is split into single letters, each its own inline \`<span>\` with an empty glyph slot laid over it. Spaces stay plain spaces. Because the letters stay inline text, the font keeps its spacing and the line wraps as normal.
2. **The opening.** When at least a third of the hero is on screen and the tab is open, it shuffles the letters and picks \`count\` of them (10 by default). After 450ms the first one turns, then one more every 240ms. Letters that turn close together never sit side by side. Each holds its emoji for 950ms, then turns back. It plays once per page load.
3. **Turning.** The letter fades out fast (160ms) with a small blur while the emoji grows in slowly over it: from 30% size and a 4px blur to full size in 560ms with a tiny overshoot, tilted at random by up to 9 degrees, with a soft drop shadow. Turning back is fast: the emoji shrinks and fades in under 200ms and the letter comes back in 340ms.
4. **Picking.** Each turn picks a glyph that isn't showing on another letter right now and isn't the one this letter showed last time, so it always feels fresh. With \`images\`, the glyphs are those pictures, cropped round with a thin ring in the page color; without, they are \`emojis\` (25 mixed ones by default).
5. **Pointer.** With a mouse or pen, a letter turns while the pointer is on it and turns back the moment it leaves. A quick sweep across a word leaves a short trail that clears itself. On touch screens a tap turns the letter for 950ms. A letter the opening is holding stays until both are done with it.
6. **Theme.** The text is the page's text color; the description is that color mixed 66% into the background. Pictures get a ring in the background color, so they sit cleanly on light and dark pages.`;

export function installPrompt(tsSource: string) {
  return `# Emoji Hero

A 1-file React section from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

A hero section whose headline plays with its own letters: as it loads, 10 random letters turn into emojis (or my own pictures) one by one and back, and any letter I point at turns into one until the pointer leaves.

## Before you build: two questions

Look through this project first: its pages and their top sections (is there a landing page, and does it already have a hero?), its headline and buttons, and any pictures it already has (team faces, product shots, logos in \`public/\` or an assets folder). Then ask me both of these in one message and wait for my answer:

1. **Which page should it go on, and where on it?** Suggest the 1–3 best places from my pages (a hero sits at the very top of a landing page, just under the navigation, usually replacing the hero that is there).
   *Why: it is the first thing visitors read, so it needs one clear spot at the top of a page.*
2. **Do you want to use your own pictures on the letters, or emojis?** My own pictures (send them or point me to them; faces and product shots work best, square, at least 160px), pictures you found in my project (name them), or emojis (the default 25).
   *Why: the letters turn into whatever is given here; with no pictures it uses emojis.*

Ask nothing else. If I say *skip*, use the best place and emojis.

## Keep it as it is

The section is the design: the centred headline whose letters stay still while an emoji or round picture grows in over them, the opening where 10 random letters turn one by one and back, and the hover that turns a letter until the pointer leaves. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the section file and the one place I picked. If the page already has a headline, description and buttons, pass them in (\`title\`, \`description\`, and the buttons as children); if not, keep the defaults and tell me they need replacing. Pass my pictures in \`images\` only if I chose pictures. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: the preview frame, its Type dropdown (Emoji / Images), its size buttons, Reset and fullscreen, and the hint text under it.

${EMOJI_HERO_SHARED_BUILD}

## Use it

\`\`\`tsx
// app/page.tsx (the page I picked)
import { EmojiHero } from "@/components/ui/emoji-hero";

export default function Home() {
  return (
    <main>
      <EmojiHero
        title={"Make something\\nfor humans"}
        description="One clear line about what the product does."
        // Only if I chose pictures: images={["/team/ana.webp", "/team/leo.webp", "/team/mia.webp"]}
      >
        <a href="/signup">Get started</a>
      </EmojiHero>
      {/* ...my other sections... */}
    </main>
  );
}
\`\`\`

- Put it at the top of the page I picked, full width. It pads itself and centres its content, so don't wrap it in extra padding.
- \`title\` must be plain text (use "\\n" for a new line), because every letter is its own piece. The buttons go in as children and keep their own styles.
- Use \`as="h2"\` only if the page already has an \`<h1>\` above it.

## Check

- It type-checks and the page renders with no console errors.
- About half a second after it comes on screen, 10 random letters turn into emojis (or my pictures) one by one, about a quarter of a second apart, each turning back after about a second. Then, with a mouse, every letter I point at turns into an emoji and turns back the moment I leave it. The letters never move and the line never shifts.
- It looks right in light and dark mode (check both): text in the page's text color, pictures round with a thin ring in the page color.
- It works with a finger on a phone at 375px wide: the headline wraps without scrolling sideways, the opening plays, and a tap turns a letter for about a second.
- With \`prefers-reduced-motion: reduce\`, there is no opening and a letter simply fades to its emoji under the pointer.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, whether it uses my pictures or emojis, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/emoji-hero.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Emoji Hero, fitted to your brand

A 1-file React section from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

A hero section whose headline plays with its own letters: as it loads, 10 random letters turn into emojis (or my own pictures) one by one and back, and any letter I point at turns into one until the pointer leaves. The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: its pages and their top sections (landing page, existing hero, navigation), its headline, description and buttons, any pictures it already has (team faces, product shots, logos in \`public/\` or an assets folder), the way it writes short UI text, its fonts, and its theme: \`--foreground\` and \`--background\` or their equivalents, Tailwind or shadcn theme, light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Which page should it go on, and where on it?** Suggest the 1–3 best places from my pages (the very top of a landing page, under the navigation, usually replacing the hero there).
      *Why: it is the first thing visitors read, so it needs one clear spot at the top of a page.*
   2. **Do you want to use your own pictures on the letters, or emojis?** My own pictures (send them or point me to them; faces and product shots work best, square, at least 160px), pictures you found in my project (name them), or emojis (suggested when you found none).
      *Why: the letters turn into whatever is given here; pictures make it about my people or product, emojis keep it light.*
   3. **Which emojis?** Only if I chose emojis: keep the default 25 mixed ones, or a set of 10–25 that fits my product (suggest one, for example food emojis for a recipe app).
      *Why: the emojis are the only color and personality in the hero, so they set its mood.*
   4. **Which words?** My existing headline, description and buttons (suggested when you found them), or a draft in my voice for me to approve. The headline should be short: 2 lines of 2–4 words each.
      *Why: every letter of the headline can turn, so a short one reads clearly even while letters are turning.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 5 lines: the place, pictures or emojis (and which), the words, and "everything else is kept as designed". Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place: which page renders \`<EmojiHero />\`, and where on it; \`as\` (\`h1\`, or \`h2\` if the page already has an \`<h1>\`).
- Pictures or emojis: \`images\` (my pictures), or \`emojis\` (my set).
- The words: \`title\`, \`description\`, and my buttons or social proof as children.

All of these are props the section already has, so the section file itself stays as written.

**Locked**

- The section is the design: the centred headline whose letters stay still while an emoji or round picture grows in over them, the opening where \`count\` (10) random letters turn one by one and back, the hover that turns a letter until the pointer leaves, with its timing and sizes. Keep them exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the section and the page I picked, no restyling, and none of the website's demo parts (the preview frame, its Type dropdown, size buttons, Reset and fullscreen, the hint text under it).

${EMOJI_HERO_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the section's own props:

\`\`\`tsx
// app/page.tsx (the page I picked)
import { EmojiHero } from "@/components/ui/emoji-hero";
import { Button } from "@/components/ui/button"; // my own button

// From my brief. Leave out any prop that stays at its default.
export default function Home() {
  return (
    <main>
      <EmojiHero
        title={"Cook something\\nyou love"}
        description="Recipes that fit the time you have."
        // Pictures: images={["/team/ana.webp", "/team/leo.webp", "/team/mia.webp"]}
        // Or emojis: emojis={["🍝", "🥑", "🍓", "🧄", "🍋", "🥐", "🍜", "🌶", "🧀", "🍩"]}
      >
        <Button asChild><a href="/signup">Start cooking</a></Button>
      </EmojiHero>
    </main>
  );
}
\`\`\`

- Colors are not props: the section reads my theme on its own (\`--foreground\` and \`--background\`, else \`--fg\` and \`--bg\`). If my theme uses other names, map them in my global CSS for this section only (for example \`.eh { --foreground: var(--text-primary); --background: var(--surface); }\`), never with hex codes. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`.
- The headline takes my page's font. Set the font on the section or its parent with \`className\`, never by editing the file.
- Pictures are cropped round to about 0.84 of the letter height, so square pictures with the subject in the middle work best. Use 6 or more, so the same one rarely shows twice in a row.
- It pads itself and centres its content, so place it full width at the top of the page.

${EMOJI_HERO_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My words show. About half a second after it comes on screen, 10 random letters turn into my pictures (or my emojis) one by one, about a quarter of a second apart, each turning back after about a second. Then, with a mouse, every letter I point at turns and turns back the moment I leave it. The letters never move and the line never shifts.
- It looks right in light and dark mode (check both): my theme's text color, pictures round with a thin ring in my background color.
- It works with a finger on a phone at 375px wide: the headline wraps without scrolling sideways, the opening plays, and a tap turns a letter for about a second.
- With \`prefers-reduced-motion: reduce\`, there is no opening and a letter simply fades to its emoji under the pointer.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/emoji-hero.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
