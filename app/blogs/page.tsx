import type { Metadata } from "next";
import { DocsLayout } from "@/components/site/docs-layout";
import { BlogListJsonLd } from "@/components/site/json-ld";
import { BLOGS } from "@/lib/blogs";
import { BlogGrid } from "@/components/site/blog-grid";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/**
 * /blogs: every post, newest first (by `published` in each blogs/<slug>/info.ts).
 * Laid out exactly like /components (2026-12-03): the sidebar, the two-tone heading over the square
 * particles, and the same filter row (by topic). Up to 3 cards a row (user, 2026-12-28), each showing
 * its whole cover picture. The cards live in components/site/blog-grid.tsx.
 */
const TITLE = "Impeccable blogs";
const LEDE = "Notes from building Impeccable UI: motion, craft, and the small details people feel.";

export const metadata: Metadata = pageMetadata({
  title: `Blogs: Notes on UI Motion and Craft | ${SITE.name}`,
  description: `Writing by ${SITE.author.name} on micro-interactions, animation and the craft behind ${SITE.name}, with live examples you can try.`,
  path: "/blogs",
});

/*
 * Plain CSS rather than new Tailwind classes, so a running pnpm dev picks it up straight away.
 * The same card behaviour as /components: cards rise in once; on hover (mouse only) the card turns a
 * soft gray, the arrow slides in and the cover leans in a touch. Phones get none of the hover.
 */
const CSS = `
/* Up to three cards a row, each at least 260px wide; fewer when the space is narrower (one on phones). */
.post-grid { display: grid; gap: 48px 32px; grid-template-columns: repeat(auto-fill, minmax(max(260px, calc((100% - 64px) / 3)), 1fr)); }
.post-card { animation: post-in 520ms var(--ease-out) backwards; animation-delay: calc(min(var(--i), 9) * 40ms); }
@keyframes post-in { from { opacity: 0; transform: translateY(10px); } }
.post-cover { transition: transform 600ms var(--ease-out); }
.post-title { transition: color 200ms var(--ease-out); }
@media (hover: hover) {
  .post-card:hover .post-cover { transform: scale(1.02); }
  .post-card:hover .post-title { color: color-mix(in srgb, var(--fg) 72%, transparent); }
}
@media (prefers-reduced-motion: reduce) {
  .post-card { animation: none; }
  .post-cover { transition: none; transform: none !important; }
}
`;

export default function BlogsPage() {
  return (
    <>
      <style>{CSS}</style>
      <DocsLayout page="/blogs" wide sections={[]}>
        <div className="mt-4">
          <h1 className="text-heading-32 text-balance sm:text-heading-40">
            Impeccable <span className="text-[var(--muted)]">blogs</span>
          </h1>
          <p className="mt-4 max-w-2xl text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{LEDE}</p>
        </div>

        <BlogGrid posts={BLOGS} />
      </DocsLayout>
      <BlogListJsonLd posts={BLOGS} description={LEDE} />
    </>
  );
}
