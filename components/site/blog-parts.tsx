import Link from "@/components/site/link";
import type { ReactNode } from "react";
import { blogDate, type BlogInfo } from "@/lib/blogs";
import { SITE, absolute } from "@/lib/seo";
import { cx } from "@/lib/utils";
import { BrowseButton } from "./browse-button";
import { CopyLinkButton } from "./blog-client";
import { Idea01Icon, Linkedin01Icon, NewTwitterIcon } from "./hugeicons";
import { Mark } from "./icons";

/*
 * The blog's reading styles (font-master, reading density). Plain CSS rather than new Tailwind
 * classes, so a running pnpm dev picks it up straight away.
 * - Body: 16/26 (+0.01em) in a slightly softened ink, at most 576px wide (about 72 characters a line).
 * - Paragraphs sit one line apart; a heading sits far from the text above it and close to its own text.
 * - Figures and the takeaway notes are a little wider than the text on big screens.
 * - The column is centred on the page; text and the wider figures share one centre line.
 */
export const BLOG_CSS = `
/* A clear pause between the byline row and the first paragraph, like a magazine page. */
.blog-body { margin-top: 4rem; }
@media (min-width: 40rem) { .blog-body { margin-top: 5rem; } }
/* Reading type (2026-12-03, user: smaller and easy to scan, font-master reading density): body 16px on a 26px
   line in a 36rem column (about 72 characters), section heads 24px (20px on phones), sub-heads 18px. */
.blog-prose { --ink: color-mix(in srgb, var(--fg) 88%, var(--sheet)); color: var(--ink); font-size: 1rem; line-height: 1.625rem; letter-spacing: 0.01em; }
.blog-col { max-width: 36rem; margin-inline: auto; }
.blog-prose > * { max-width: 36rem; margin-inline: auto; }
.blog-prose > p, .blog-prose > ul, .blog-prose > ol { margin-top: 1.25rem; }
.blog-prose > p:first-child { margin-top: 0; }
.blog-prose strong { font-weight: 600; color: var(--fg); }
.blog-prose em { font-style: italic; }
.blog-prose a { color: var(--fg); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--fg) 30%, transparent); text-underline-offset: 4px; text-decoration-thickness: 1px; transition: text-decoration-color 200ms var(--ease-out); }
@media (hover: hover) { .blog-prose a:hover { text-decoration-color: var(--fg); } }
.blog-prose > h2 { margin-top: 3rem; color: var(--fg); scroll-margin-top: 6rem; font-size: var(--text-heading-20); line-height: var(--text-heading-20--line-height); letter-spacing: var(--text-heading-20--letter-spacing); font-weight: 600; }
@media (min-width: 40rem) { .blog-prose > h2 { font-size: var(--text-heading-24); line-height: var(--text-heading-24--line-height); letter-spacing: var(--text-heading-24--letter-spacing); } }
.blog-prose > h3 { margin-top: 2rem; color: var(--fg); scroll-margin-top: 6rem; font-size: 1.125rem; line-height: 1.625rem; letter-spacing: -0.005em; font-weight: 600; }
.blog-prose > h2 + p, .blog-prose > h3 + p { margin-top: 0.5rem; }
.blog-prose > ul { padding-left: 1.25rem; list-style: disc; }
.blog-prose > ul > li { padding-left: 0.25rem; }
.blog-prose > ul > li + li { margin-top: 0.5rem; }
.blog-prose > ul > li::marker { color: var(--muted); }
.blog-prose > figure, .blog-prose > aside { margin-top: 2rem; margin-bottom: 0.5rem; }
@media (min-width: 64rem) { .blog-prose > figure, .blog-prose > aside.blog-wide { max-width: 44rem; } }
.blog-figure-box { border-radius: 1rem; overflow: hidden; background: var(--panel-2); box-shadow: 0 0 0 1px var(--line); }
.blog-share { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 999px; color: var(--muted); box-shadow: 0 0 0 1px var(--line); transition: color 200ms var(--ease-out), background-color 200ms var(--ease-out), transform 160ms var(--ease-out); }
.blog-share:active { transform: scale(0.94); }
@media (hover: hover) { .blog-share:hover { color: var(--fg); background: color-mix(in srgb, var(--fg) 4%, transparent); } }
.blog-swap { grid-area: 1 / 1; display: grid; place-items: center; opacity: 0; transform: scale(0.6); filter: blur(2px);
  transition: opacity 120ms cubic-bezier(.4,0,1,1), transform 120ms cubic-bezier(.4,0,1,1), filter 120ms; }
.blog-swap[data-on] { opacity: 1; transform: none; filter: none;
  transition: opacity 320ms var(--ease-out), transform 420ms var(--ease-out), filter 320ms var(--ease-out); }
@media (prefers-reduced-motion: reduce) { .blog-swap, .blog-swap[data-on], .blog-share { transition: none; } }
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

/** One quiet line above the title: only the date it was published (user, 2026-12-03). "All blogs" sits on the same line, in the left margin. */
export function PostMeta({ post, className }: { post: BlogInfo; className?: string }) {
  return (
    <p className={cx("text-label-14 text-[var(--muted)]", className)}>
      Published <time dateTime={post.published}>{blogDate(post.published)}</time>
    </p>
  );
}

/**
 * The top of a post (2026-12-03, reading layout): the published date, the title, then the byline with the
 * share buttons. No lead under the title: the description shows on /blogs and stays in the meta description.
 */
export function PostHeader({ post }: { post: BlogInfo }) {
  return (
    <header className="blog-col">
      <PostMeta post={post} />
      <h1 className="mt-4 text-heading-32 text-balance sm:text-heading-40">{post.title}</h1>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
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
    <h2 id={id} className="text-balance">
      {children}
    </h2>
  );
}

export function H3({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-balance">
      {children}
    </h3>
  );
}

/** A short note after a section: the one line to remember. */
export function Takeaway({ children }: { children: ReactNode }) {
  return (
    <aside className="blog-wide flex gap-3 rounded-2xl bg-[var(--panel-2)] px-5 py-4 shadow-[0_0_0_1px_var(--line)]">
      <Idea01Icon size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" />
      <p className="text-copy-14 text-pretty">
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
    <footer className="blog-col mt-20">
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

