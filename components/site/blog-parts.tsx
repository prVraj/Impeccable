import Link from "next/link";
import type { ReactNode } from "react";
import { blogDate, type BlogInfo } from "@/lib/blogs";
import { SITE, absolute } from "@/lib/seo";
import { cx } from "@/lib/utils";
import { BrowseButton } from "./browse-button";
import { CopyLinkButton } from "./blog-client";
import { ArrowLeft01Icon, Idea01Icon, Linkedin01Icon, NewTwitterIcon } from "./hugeicons";
import { Mark } from "./icons";

/*
 * The blog's reading styles (font-master, reading density). Plain CSS rather than new Tailwind
 * classes, so a running pnpm dev picks it up straight away.
 * - Body: Copy 18 (18/28, +0.01em) in a slightly softened ink, at most 640px wide (about 68 characters a line).
 * - Paragraphs sit one line apart; a heading sits far from the text above it and close to its own text.
 * - Figures and the takeaway notes are a little wider than the text on big screens, like Notion's posts.
 */
export const BLOG_CSS = `
.blog-prose { --ink: color-mix(in srgb, var(--fg) 88%, var(--sheet)); color: var(--ink); }
.blog-prose > * { max-width: 40rem; margin-inline: auto; }
.blog-prose > p, .blog-prose > ul, .blog-prose > ol { margin-top: 1.5rem; }
.blog-prose > p:first-child { margin-top: 0; }
.blog-prose strong { font-weight: 600; color: var(--fg); }
.blog-prose em { font-style: italic; }
.blog-prose a { color: var(--fg); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--fg) 30%, transparent); text-underline-offset: 4px; text-decoration-thickness: 1px; transition: text-decoration-color 200ms var(--ease-out); }
@media (hover: hover) { .blog-prose a:hover { text-decoration-color: var(--fg); } }
.blog-prose > h2 { margin-top: 4rem; color: var(--fg); scroll-margin-top: 5rem; }
.blog-prose > h3 { margin-top: 2.75rem; color: var(--fg); scroll-margin-top: 5rem; }
.blog-prose > h2 + p, .blog-prose > h3 + p { margin-top: 0.75rem; }
.blog-prose > ul { padding-left: 1.25rem; list-style: disc; }
.blog-prose > ul > li { padding-left: 0.25rem; }
.blog-prose > ul > li + li { margin-top: 0.625rem; }
.blog-prose > ul > li::marker { color: var(--muted); }
.blog-prose > figure, .blog-prose > aside { margin-top: 2.5rem; margin-bottom: 0.5rem; }
@media (min-width: 64rem) { .blog-prose > figure, .blog-prose > aside.blog-wide { max-width: 47.5rem; } }
.blog-figure-box { border-radius: 1rem; overflow: hidden; background: var(--panel-2); box-shadow: 0 0 0 1px var(--line); }
.blog-share { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 999px; color: var(--muted); box-shadow: 0 0 0 1px var(--line); transition: color 200ms var(--ease-out), background-color 200ms var(--ease-out), transform 160ms var(--ease-out); }
.blog-share:active { transform: scale(0.94); }
@media (hover: hover) { .blog-share:hover { color: var(--fg); background: color-mix(in srgb, var(--fg) 4%, transparent); } }
.blog-swap { grid-area: 1 / 1; display: grid; place-items: center; opacity: 0; transform: scale(0.6); filter: blur(2px);
  transition: opacity 120ms cubic-bezier(.4,0,1,1), transform 120ms cubic-bezier(.4,0,1,1), filter 120ms; }
.blog-swap[data-on] { opacity: 1; transform: none; filter: none;
  transition: opacity 320ms var(--ease-out), transform 420ms var(--ease-out), filter 320ms var(--ease-out); }
.blog-card-img { transition: transform 600ms var(--ease-out); }
@media (hover: hover) { .blog-card:hover .blog-card-img { transform: scale(1.02); } .blog-card:hover .blog-card-title { text-decoration-color: currentColor; } }
.blog-card-title { text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 5px; text-decoration-thickness: 1px; transition: text-decoration-color 240ms var(--ease-out); }
@media (prefers-reduced-motion: reduce) { .blog-swap, .blog-swap[data-on], .blog-card-img, .blog-share { transition: none; } }
`;

/** The author's mark: the Impeccable hexagon on a brand disc. */
export function AuthorMark({ size = 40 }: { size?: number }) {
  return (
    <span className="btn-brand grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size }} aria-hidden="true">
      <Mark className="h-[45%] w-[40%] text-white" />
    </span>
  );
}

/** X, LinkedIn and Copy link, for the post's own address. */
export function ShareRow({ post, className }: { post: BlogInfo; className?: string }) {
  const url = absolute(`/blogs/${post.slug}`);
  const text = `${post.title} by ${SITE.x}`;
  return (
    <div className={cx("flex items-center gap-2", className)}>
      <a
        className="blog-share"
        href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        title="Share on X"
      >
        <NewTwitterIcon size={16} />
      </a>
      <a
        className="blog-share"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
      >
        <Linkedin01Icon size={16} />
      </a>
      <CopyLinkButton url={url} />
    </div>
  );
}

/** Topic, date and reading time in one quiet line. */
export function PostMeta({ post, className }: { post: BlogInfo; className?: string }) {
  return (
    <p className={cx("flex flex-wrap items-center gap-x-2 text-label-14 text-[var(--muted)]", className)}>
      <span className="font-semibold text-[var(--fg)]">{post.topic}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={post.published}>{blogDate(post.published)}</time>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">{post.minutes}&nbsp;min read</span>
    </p>
  );
}

/** A small round pill with a left arrow: "Back" on /blogs, "All blogs" on a post. */
export function BackLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cx(
        "press inline-flex h-8 items-center gap-1 rounded-full pr-3 pl-2 text-label-13 font-semibold text-[var(--muted)] shadow-[0_0_0_1px_var(--line)] transition-colors hover:text-[var(--fg)]",
        className,
      )}
    >
      <ArrowLeft01Icon size={14} />
      {children}
    </Link>
  );
}

/** The top of a post: back to all blogs, meta, title, lead, byline and share. */
export function PostHeader({ post }: { post: BlogInfo }) {
  return (
    <header className="mx-auto max-w-[40rem]">
      <BackLink href="/blogs">All blogs</BackLink>
      <PostMeta post={post} className="mt-8" />
      <h1 className="mt-4 text-heading-32 text-balance sm:text-heading-40">{post.title}</h1>
      <p className="mt-5 text-copy-18 text-pretty text-[var(--muted)]">{post.description}</p>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--line)] py-4">
        <Byline />
        <ShareRow post={post} />
      </div>
    </header>
  );
}

export function Byline() {
  return (
    <a href={SITE.author.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3">
      <AuthorMark />
      <span className="flex flex-col gap-0.5">
        <span className="text-label-14 font-semibold text-[var(--fg)]">{SITE.author.name}</span>
        <span className="text-label-13 text-[var(--muted)]">{SITE.author.jobTitle} · {SITE.name}</span>
      </span>
    </a>
  );
}

/** A section heading with an id, so "Copy link to heading" style links and search results can land on it. */
export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-heading-24 text-balance sm:text-heading-32">
      {children}
    </h2>
  );
}

export function H3({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-heading-20 text-balance">
      {children}
    </h3>
  );
}

/** A Notion-style note after a section: the one line to remember. */
export function Takeaway({ children }: { children: ReactNode }) {
  return (
    <aside className="blog-wide flex gap-3 rounded-2xl bg-[var(--panel-2)] px-5 py-4 shadow-[0_0_0_1px_var(--line)]">
      <Idea01Icon size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" />
      <p className="text-copy-16 text-pretty">
        <strong>The takeaway:</strong> {children}
      </p>
    </aside>
  );
}

/** A picture, video or live demo, with a caption under it. `link` points to the item it shows. */
export function Figure({ children, caption, link }: { children: ReactNode; caption: ReactNode; link?: { href: string; label: string } }) {
  return (
    <figure>
      {children}
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-copy-14 text-pretty text-[var(--muted)]">
        <span className="max-w-[34rem]">{caption}</span>
        {link && (
          <Link href={link.href} className="shrink-0 font-semibold text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]">
            {link.label}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

/** A live Impeccable item inside the post. `@container` so the item's own demo sizes itself to the column. */
export function Live({ children }: { children: ReactNode }) {
  return <div className="@container">{children}</div>;
}

/** The end of a post: who wrote it, share again, and the way into the library. */
export function PostEnd({ post }: { post: BlogInfo }) {
  return (
    <footer className="mx-auto mt-20 max-w-[40rem]">
      <div className="flex flex-col gap-5 rounded-2xl bg-[var(--panel-2)] p-6 shadow-[0_0_0_1px_var(--line)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Byline />
          <ShareRow post={post} />
        </div>
        <p className="text-copy-16 text-pretty text-[var(--muted)]">
          I design and build every piece in Impeccable UI by hand. Each one comes with its code and two prompts for your AI tool, free
          and open source.
        </p>
        <div>
          <BrowseButton />
        </div>
      </div>
    </footer>
  );
}

/** A post on /blogs. `featured` is the big one at the top: picture beside the words on wide screens. */
export function BlogCard({ post, featured }: { post: BlogInfo; featured?: boolean }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className={cx("blog-card group grid gap-5", featured && "lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10")}
    >
      <span className="block overflow-hidden rounded-2xl bg-[var(--panel-2)] shadow-[0_0_0_1px_var(--line)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover.light} alt={post.cover.alt} width={1200} height={648} className="blog-card-img block h-auto w-full dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover.dark} alt={post.cover.alt} width={1200} height={648} className="blog-card-img hidden h-auto w-full dark:block" />
      </span>
      <span className="flex flex-col">
        <PostMeta post={post} />
        <span className={cx("blog-card-title mt-3 text-balance text-[var(--fg)]", featured ? "text-heading-24 sm:text-heading-32" : "text-heading-20")}>
          {post.title}
        </span>
        <span className="mt-3 text-copy-16 text-pretty text-[var(--muted)]">{post.excerpt}</span>
        <span className="mt-6 flex items-center gap-3">
          <AuthorMark size={32} />
          <span className="text-label-14 font-semibold text-[var(--fg)]">{SITE.author.name}</span>
        </span>
      </span>
    </Link>
  );
}
