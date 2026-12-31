# Adding an item

An item is anything in the library: a component, a button, a loader, a section, an animation, an interaction or a skill. Each one lives in its own folder, `items/<name>/`, and has one line in `items/list.ts`. The sidebar, search, docs page, home iMac and install file all read from there.

Use lowercase words joined by dashes for the name, like `price-slider`. It becomes the web address (`/docs/price-slider`) and the install file name.

## Steps

1. **Copy the closest item.** For a component, copy `items/password-strength/` to `items/price-slider/`. For a button, copy `items/peter-tingle-button/`. For a loader, copy `items/tug-of-work-loader/`. For a background, copy `items/loupe-grid/`. For an interaction, copy `items/click-pop/`. For a login page, copy `items/hex-login/`. Rename the component file to match the folder: `items/price-slider/price-slider.tsx`.
2. **Build the component** in `price-slider.tsx`. This is the file people install, so it only imports React.
3. **Fill in `info.ts`**:
   - `slug`: the folder name.
   - `name`: how it is written on the site, in plain words with spaces and never a dash, like `Price slider`. Dashes belong only in the slug. Why: a dashed name reads like code, not a product name. `pnpm check` fails on a dash.
   - `group`: `components`, `intentional`, `buttons`, `loaders`, `backgrounds`, `sections`, `animations`, `skills` or `interactions`. Every button goes in `buttons`, every loader or progress bar in `loaders`, every background (a grid or pattern behind a section or page) in `backgrounds` and every small website interaction (like a pop at the pointer on every click) in `interactions`, never in `components`. Everything in `interactions` is Pro: follow "A Pro item" below. An item with real logic behind it (timers, intent, rules people would never guess) goes in `intentional` and lists those rules in `logic`.
   - `family`: only for a variant inside a family page, like `login-pages`.
   - `blurb`: one short line for the docs home, search and family cards.
   - `description`: two lines at most, used under the page title, as the meta description and in the install file. Follow the descriptions skill.
   - `tags`: the small labels under the title.
   - `added`: now, as `"2026-11-12 14:30"`. The newest item shows first in search, in the home page's New pill and at the top of /components.
   - `updated` (leave it out for a new item): when you later give it a change people would notice (a new look, behaviour or option), set it to that time, like `"2026-11-24 12:30"`. The 5 latest updates get the purple Updated chip in the sidebar, phone menu, /components and search (an item that is still New keeps New). Small fixes don't count.
   - `logic` (Intentional items only): the Logic section, groups of rules like `{ title: "Hover card", rules: ["Point at a chat and wait 400 ms..."] }`. Write each rule as one plain sentence a person can check by trying it, with the real number when there is one. Keep only rules that are specific to this item and change what a person sees or does; ask "why is this here?" for each, and add the why to the sentence ("..., so a small slip doesn't lose it") when it isn't obvious. Leave out generic basics every menu has (flip when there's no room, close on outside click). Its page shows them right after Installation (`<LogicCheckpoint>` in docs.tsx, and `{ id: "logic", title: "Logic" }` in its sections list). Copy `items/intent-sidebar/` for a new one.
   - `types` (only for an item with more than one type, size or direction, the ones its Types section shows): `[{ id: "fade", label: "Fade" }, { id: "full", label: "Full" }]`, the default first. Its page then gets a Type dropdown right after Preview | Code, so visitors switch the live preview between them at any width (and in fullscreen) instead of guessing. The main demo takes the picked `id` as a `type` prop; a demo with its own type pills also takes `onTypeChange` and calls it, so the dropdown stays in step (see `items/loupe-grid/demo.tsx`). `pnpm check` fails when a page has a Types section but no `types`.
   - `seo`: `{ keyword, title }`, the words people search for it. `title` goes in the browser tab as "<name>: <title> | Impeccable UI" (65 characters at most), like `"Fire Page Transition for React"`. The visible name never changes.
4. **Write `demo.tsx`**, the live preview. Use the secondary pill button, never the brand button. The card behind it stays plain (`card`), with no dotted pattern, and so does the item's `tv.tsx`. Use `@min-[40rem]:` instead of `sm:` so it reacts to the preview width. A family member's `demo.tsx` also exports `Thumb`, the picture on the family page's card.
5. **Write `tv.tsx`**, its channel on the home iMac. Draw it inside `<Screen>` from `components/site/tv-screen`.
6. **Write `docs.tsx`**, the page: Showcase (preview, install bar, hint, and `types={info.types}` when it has types; its `files` are `{ id: "ts", label: "<slug>.tsx", src: "/code/<slug>.tsx.json" }` and the same for `jsx`, so the code loads only when Code is opened), then Types or Position if it has variants, then Prompts, Usage and Props. The title, description and tags come from `info.ts`. Text on the page uses the type tokens from `docs/TYPOGRAPHY.md` (for example `text-copy-16` for paragraphs, `text-heading-16` for a small heading, `text-code-inline` for code inside a sentence), never a px size like `text-[15px]`.
7. **Write `prompts.ts`**: `installPrompt` and `blendPrompt`, following the prompts skill. On the page, the prompt tabs are `promptTab("<slug>", "install", installPrompt)` and `promptTab("<slug>", "blend", blendPrompt)` from `@/components/site/html`: the page carries only the first few lines, and the whole prompt is a plain file (`/prompts/<slug>.install.txt`, written at build) that loads only when someone clicks Copy or "Show full prompt". Never put a whole prompt on the page. Links on any page import `Link` from `@/components/site/link`, never `next/link`. Skills have no prompts, so skip this for a skill.
8. **Add one line** to `items/list.ts`, where it should sit in the sidebar.
9. **Run `pnpm dev`.** The checker runs first. If a piece is missing it stops and says which, for example `price-slider: tv.tsx is missing (its channel on the home iMac; without it the TV goes blank)`.
10. **Make its still for /components.** With the site running (`pnpm dev` or `pnpm start`), run `node scripts/previews.mjs`. It films the new item's `tv.tsx` on the /components page and saves `public/previews/<slug>-light.webp` and `-dark.webp` (small WebP pictures; the cards show these until you hover). Until then its card plays live, so nothing breaks. Run it again with the slug (`node scripts/previews.mjs <slug>`) after changing `tv.tsx`.
11. **Run `pnpm registry:build`** so the install command works. Leave `README.md` alone: it describes the project, not each item, and the website is the list.
12. **Before you push**, run the edge-case check, then the pre-push check.

## A skill

A skill's folder holds only `info.ts` and `docs.tsx`. Its files live in `skills/<name>/` and its zip in `public/downloads/`.

## A family page

A family page (like Login pages) is one sidebar entry that lists all its variants. Its `info.ts` has `kind: "family"` and its folder holds `info.ts` and `docs.tsx`. Each variant points back with `family: "<family name>"`.

## Changing or removing an item

To change an item, open its folder: everything it uses is there. To remove one, delete its folder and its line in `items/list.ts`.

Never edit `generated/`, `public/r/`, `registry.json` or `app/docs/<name>/page.tsx`. They are rewritten every time.

## A Pro item

Its page and live demo stay public. Its code and prompts open only with a Pro key: the build writes them to
`out/pro/`, and the backend checks the key (docs/PAYMENTS.md). `pnpm check` names any step you miss.

1. In its `info.ts`, add `pro: true`.
2. In `lib/pro.ts`, add its slug to `PRO_ITEMS`. The badge, the lock and the pop-up follow by themselves.
   In the side panel and phone menu, Interactions says Pro once, on its heading (`pro: true` in `GROUPS`, `lib/site.ts`), never
   on each interaction (the user's rule, 2026-12-31).
3. In `.mirror-exclude`, add `items/<slug>/`, in the same commit. If it was ever committed as a free item, also add
   `generated/js/<slug>/` and `public/r/<slug>.json`.
4. In its `docs.tsx`, start its file addresses with `/pro` (`/pro/code/<slug>.tsx.json`, `/pro/code/<slug>.jsx.json`)
   and leave out `installUrl`. In `prompts.ts`, leave out the "Fastest path" part: a Pro item has no install file.
   `promptTab` does its part by itself.
5. It must never have been public: delete `public/r/<slug>.json` and `generated/js/<slug>/` if they exist.
6. No free item or template may use it, or the public copy of the site stops building. A page that only shows its demo (the home page, a blog post)
   imports it through a small file in `generated/items/` with an empty stand-in, like `blog-demos.tsx`.
7. After it is live, run `pnpm pro:repo <folder>` and push that folder, so Lifetime buyers get it too.
