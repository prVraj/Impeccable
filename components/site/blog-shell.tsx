import Link from "@/components/site/link";
import type { ReactNode } from "react";
import { GITHUB, TALK } from "@/lib/site";
import { Button } from "./button";
import { Tooltip } from "./tooltip";
import { GitHub, Mark } from "./icons";
import { ThemeToggle } from "./theme-toggle";

/**
 * The reading layout of a blog post (2026-12-03): no sidebar, no Search, nothing to wander off to.
 * A plain top bar (logo and name on the left; "star me" (GitHub) and Talk to Vraj on the right), then the post in
 * the middle of the page. "All blogs" sits in the left margin on the line of the published date
 * (phones: just above it). Plain CSS rather than new Tailwind classes, so a running pnpm dev picks it up.
 */
const CSS = `
.blog-bar { padding: 14px 20px; background: color-mix(in srgb, var(--bg) 80%, transparent); }
@media (min-width: 40rem) { .blog-bar { padding: 18px 40px; } }
@media (min-width: 64rem) { .blog-bar { padding: 20px 64px; } }
/* "star me" | Talk to Vraj, split by a thin line with room on both sides, like the docs tab. */
.blog-bar-links { gap: 12px; }
@media (min-width: 40rem) { .blog-bar-links { gap: 16px; } }
.blog-bar-rule { width: 1px; height: 16px; flex-shrink: 0; background: var(--line); }
.blog-read { display: grid; grid-template-columns: minmax(0, 1fr); padding: 40px 20px 96px; }
.blog-read-back { order: -1; margin-bottom: 20px; }
@media (min-width: 40rem) { .blog-read { padding: 64px 32px 112px; } }
@media (min-width: 64rem) {
  .blog-read { grid-template-columns: minmax(0, 1fr) min(47.5rem, 100%) minmax(0, 1fr); column-gap: 32px; padding: 88px 48px 128px; }
  .blog-read-back { grid-column: 1; grid-row: 1; align-self: start; justify-self: start; margin: 0; }
  .blog-read-main { grid-column: 2; grid-row: 1; }
}
/* "On this page" on the right, pinned to the middle of the screen the whole time you read (fixed, so it never
   drifts while the page scrolls), its left line right under the bulb's wire (Toc sets the exact right margin).
   Only on screens wide enough to keep it clear of the figures. */
.blog-read-toc { display: none; }
@media (min-width: 88rem) {
  .blog-read-toc { display: flex; flex-direction: column; justify-content: center; position: fixed; top: 0; right: 0; z-index: 10;
    height: 100dvh; width: 11.5rem; padding-block: 112px; margin-right: 48px; pointer-events: none; }
  .blog-read-toc > * { pointer-events: auto; }
}
.blog-read-toc .docs-toc-list { min-height: 0; max-height: 100%; overflow-y: auto; }
`;

export function BlogShell({ back, toc, children }: { back: ReactNode; toc?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[var(--bg)]">
      <style>{CSS}</style>
      <header className="blog-bar sticky top-0 z-40 flex items-center justify-between gap-4 backdrop-blur-xl backdrop-saturate-150">
        <Link href="/" className="flex items-center gap-2 text-heading-16">
          <Mark className="h-6 w-[21px] text-[var(--fg)]" />
          Impeccable
        </Link>
        <div className="blog-bar-links flex items-center text-label-14 text-[var(--muted)]">
          {/* The bulb hangs under "star me", like it hangs under Search on every docs page; its frame sits
              behind the link so clicks reach both. */}
          <div className="relative flex items-center self-stretch">
            <div className="absolute inset-y-0 left-1/2 z-0 flex -translate-x-1/2">
              <ThemeToggle />
            </div>
          <Tooltip label="star if you are human" className="relative z-10">
            <a
              href={GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-sound
              aria-label="Star Impeccable on GitHub"
              className="flex h-9 items-center gap-1.5 rounded-md transition-colors hover:text-[var(--fg)]"
            >
              <GitHub className="size-4" />
              <span className="hidden sm:inline">star me</span>
            </a>
          </Tooltip>
          </div>
          <span className="blog-bar-rule" aria-hidden="true" />
          <Tooltip label="Improve your product!" align="end">
            <Button href={TALK} size="sm" data-cta-sound>
              Talk to Vraj
            </Button>
          </Tooltip>
        </div>
      </header>
      <div className="blog-read">
        {/* The post comes first in the page for screen readers; the grid draws "All blogs" in the left margin. */}
        <div className="blog-read-main min-w-0">{children}</div>
        <div className="blog-read-back">{back}</div>
        {toc && (
          <aside aria-label="On this page" className="blog-read-toc">
            <div className="docs-toc-list no-scrollbar">{toc}</div>
          </aside>
        )}
      </div>
    </div>
  );
}
