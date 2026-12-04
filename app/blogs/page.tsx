import type { Metadata } from "next";
import Link from "@/components/site/link";
import { DocsLayout } from "@/components/site/docs-layout";
import { BlogListJsonLd } from "@/components/site/json-ld";
import { BLOGS, blogDate, type BlogInfo } from "@/lib/blogs";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/**
 * /blogs: every post, newest first (by `published` in each blogs/<slug>/info.ts).
 * Laid out exactly like /components (2026-12-03): the sidebar, the two-tone heading over the square
 * particles. Cards are 2 a row (1 on phones), each showing its whole cover picture.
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
/* Two cards a row when each can be at least 340px wide (so a title never squeezes into three short lines), else one. */
.post-grid { display: grid; gap: 56px 40px; grid-template-columns: repeat(auto-fill, minmax(max(340px, calc((100% - 40px) / 2)), 1fr)); }
.post-card { animation: post-in 520ms var(--ease-out) backwards; animation-delay: calc(min(var(--i), 9) * 40ms); }
@keyframes post-in { from { opacity: 0; transform: translateY(10px); } }
.post-cover { transition: transform 600ms var(--ease-out); }
.post-title { transition: color 200ms var(--ease-out); }
@media (min-width: 40rem) { .post-title { font-size: var(--text-heading-24); line-height: var(--text-heading-24--line-height); letter-spacing: var(--text-heading-24--letter-spacing); } }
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

        <ul className="post-grid mt-12">
          {BLOGS.map((p, n) => (
            <li key={p.slug} className="flex">
              <PostCard post={p} index={n} />
            </li>
          ))}
        </ul>
      </DocsLayout>
      <BlogListJsonLd posts={BLOGS} description={LEDE} />
    </>
  );
}

/**
 * One post, laid out like a magazine index (2026-12-03): the whole cover picture (never cropped), then a small
 * gray topic label, the title, the gray excerpt, and the date and read time at the two ends of one line.
 * No box around it: the picture's own rounded frame is the card.
 */
function PostCard({ post, index }: { post: BlogInfo; index: number }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="post-card group flex w-full flex-col rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--brand-500)]"
      style={{ "--i": index } as React.CSSProperties}
    >
      {/* The cover at its own shape, so all of it shows. */}
      <div className="post-frame overflow-hidden rounded-xl bg-[var(--panel-2)] shadow-[0_0_0_1px_var(--line)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.cover.light}
          alt={post.cover.alt}
          width={1200}
          height={648}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="post-cover block h-auto w-full dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.cover.dark}
          alt={post.cover.alt}
          width={1200}
          height={648}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="post-cover hidden h-auto w-full dark:block"
        />
      </div>

      <div className="flex flex-1 flex-col pt-5">
        {/* Type (font-master, magazine card): Label 14 topic, Heading 20/24 title, Copy 16 excerpt, Label 14 meta.
            Two tones only: the title in ink, everything around it in gray. */}
        <p className="text-label-14 text-[var(--muted)]">{post.topic}</p>
        <h2 className="post-title mt-2 text-heading-20 text-balance text-[var(--fg)]">{post.title}</h2>
        <p className="mt-2.5 text-copy-16 text-pretty text-[var(--muted)]">{post.excerpt}</p>
        <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-label-14 text-[var(--muted)]">
          <time dateTime={post.published}>{blogDate(post.published)}</time>
          <span className="tabular-nums">{post.minutes}&nbsp;min read</span>
        </p>
      </div>
    </Link>
  );
}
