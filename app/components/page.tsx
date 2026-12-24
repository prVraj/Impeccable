import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { DocsLayout } from "@/components/site/docs-layout";
import { LibraryGrid } from "@/components/site/library-grid";
import { ListJsonLd } from "@/components/site/json-ld";
import { GROUPS, LIBRARY, pageMetadata, type Group } from "@/lib/site";
import { SITE } from "@/lib/seo";

/**
 * /components: everything in the library, newest first (by `added` in each info.ts), so a new
 * item lands at the top on its own. "Browse components" on the home page and the 404 page opens it.
 * Each card is a still picture until you hover it; see components/site/library-card.tsx.
 * A filter row above the cards (All, then one pill per sidebar group) shows one group at a time;
 * see components/site/library-grid.tsx.
 */

const TITLE = "Impeccable components";
const LEDE = "Every component, background, animation and interaction, newest first. Each one comes with a live preview, its code and two prompts for your AI tool.";

export const metadata: Metadata = pageMetadata({
  title: `All Components: Animated React UI, Newest First | ${SITE.name}`,
  description: `Every ${SITE.name} component, background, animation and interaction in one list, newest first, with a preview of each.`,
  path: "/components",
});

/**
 * The groups this page shows (user, 2026-12-24): their items, and a filter pill each.
 * Buttons, Intentional, Loaders, Sections and Skills are left off this page; they stay in the sidebar and search.
 */
const SHOWN: Group[] = ["components", "backgrounds", "animations", "interactions"];
const ITEMS = LIBRARY.filter((i) => SHOWN.includes(i.group));

/** Stills are checked once, when the page is built. */
const hasStill = (slug: string) =>
  ["light", "dark"].every((t) => existsSync(join(process.cwd(), "public/previews", `${slug}-${t}.webp`)));

/*
 * Plain CSS rather than new Tailwind classes, so a running pnpm dev picks it up straight away.
 * - Cards rise in once, a few at a time (only the first rows wait; the rest are below the fold).
 * - Calm and flat at rest: hairline borders, no shadow, small type, four a row on wide screens.
 * - Hover (mouse only): the whole card turns a soft gray (border stays as is), the arrow slides in, and the live preview comes
 *   into focus (blur to sharp) over the still, which softens behind it. Phones get none of this.
 */
const CSS = `
.lib-card { animation: lib-in 520ms var(--ease-out) backwards; animation-delay: calc(min(var(--i), 9) * 40ms); }
@keyframes lib-in { from { opacity: 0; transform: translateY(10px); } }
.lib-card { transition: background-color 200ms var(--ease-out), transform 160ms var(--ease-out); }
.lib-arrow { opacity: 0; transform: translateX(-4px); transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out); }
.lib-still { transition: filter 360ms var(--ease-out), transform 360ms var(--ease-out); }
.lib-live { opacity: 0; filter: blur(8px); transform: scale(1.03);
  transition: opacity 280ms var(--ease-out), filter 380ms var(--ease-out), transform 380ms var(--ease-out); }
.lib-live[data-shown] { opacity: 1; filter: none; transform: none; }
.lib-card[data-live] .lib-still { filter: blur(4px); transform: scale(1.02); }
.lib-sheet { transition: transform 260ms var(--ease-out); }
/* The channels' iMac warm-up flash belongs to the iMac, not to a card. */
.lib-live .imac-power-on { animation: none; }
.lib-live .imac-power-flash { display: none; }
@media (hover: hover) {
  .lib-card:hover, .lib-card:focus-visible { background-color: color-mix(in srgb, var(--fg) 4%, var(--sheet)); }
  .lib-card:hover .lib-arrow, .lib-card:focus-visible .lib-arrow { opacity: 1; transform: none; }
  .lib-card:hover .lib-sheet { transform: translateY(-3px); }
}
/* Filter row: the white card glides to the picked pill (calm in, about 300ms). On phones the row scrolls
   sideways and fades out only at an edge that still has pills behind it. */
.lib-filter-glide { transition: transform 320ms var(--ease-out), width 320ms var(--ease-out); }
.lib-filter { --fade-start: 0px; --fade-end: 0px;
  mask-image: linear-gradient(to right, transparent, #000 var(--fade-start), #000 calc(100% - var(--fade-end)), transparent); }
.lib-filter[data-fade-start] { --fade-start: 32px; }
.lib-filter[data-fade-end] { --fade-end: 32px; }
@media (prefers-reduced-motion: reduce) {
  .lib-card { animation: none; }
  .lib-filter-glide { transition: none; }
  .lib-arrow, .lib-sheet { transition: opacity 150ms; transform: none !important; }
}
`;

export default function ComponentsPage() {
  return (
    <>
      <style>{CSS}</style>
      <DocsLayout page="/components" wide sections={[]}>
        <div className="mt-4">

          <h1 className="text-heading-32 text-balance sm:text-heading-40">
            Impeccable <span className="text-[var(--muted)]">components</span>
          </h1>
          <p className="mt-4 max-w-2xl text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{LEDE}</p>
        </div>

        <LibraryGrid
          groups={GROUPS.filter((g) => SHOWN.includes(g.id))}
          items={ITEMS.map((i) => ({ slug: i.slug, name: i.name, blurb: i.blurb, group: i.group, still: hasStill(i.slug) }))}
        />
      </DocsLayout>
      <ListJsonLd items={ITEMS} path="/components" name={TITLE} description={LEDE} />
    </>
  );
}
