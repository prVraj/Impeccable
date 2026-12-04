"use client";

import { useEffect, useRef, useState } from "react";
import NextLink from "@/components/site/link";
import { useRouter } from "next/navigation";
import { cx } from "@/lib/utils";
import { ArrowLeft01Icon, Link01Icon, Tick02Icon } from "./hugeicons";
import { notifyCopy } from "./copy-toast";
import { Toc } from "./toc";

/**
 * A looping figure video, one file per theme (light shows in light, dark in dark).
 * It only plays while it is on screen, never loads the hidden theme's file, and
 * under reduced motion it stays on its poster (the payoff frame), so the picture still tells the story.
 */
export function BlogVideo({ name, label, ratio }: { name: string; label: string; ratio: string }) {
  return (
    <div className="relative overflow-hidden rounded-[inherit]" style={{ aspectRatio: ratio }}>
      <LoopVideo src={`${name}-light`} label={label} className="dark:hidden" />
      <LoopVideo src={`${name}-dark`} label={label} className="hidden dark:block" />
    </div>
  );
}

function LoopVideo({ src, label, className }: { src: string; label: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      ([e]) => {
        // A display:none video (the other theme) never intersects, so it never loads.
        if (e.isIntersecting && !still.matches) {
          if (v.preload !== "auto") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className={cx("absolute inset-0 size-full object-cover", className)}
      src={`${src}.mp4`}
      poster={`${src}.webp`}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}

/**
 * Copy link: the page's address goes to the clipboard and the icon turns into a tick
 * that holds for a moment (comes in calm, leaves quickly). A tiny micro-interaction of its own.
 */
export function CopyLinkButton({ url, className }: { url: string; className?: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      aria-label={done ? "Link copied" : "Copy link"}
      title={done ? "Link copied" : "Copy link"}
      onClick={() => {
        navigator.clipboard?.writeText(url).then(() => {
          setDone(true);
          notifyCopy("Link copied", "Link to this post copied to clipboard.");
        }, () => {});
      }}
      className={cx("blog-share relative", className)}
    >
      <span className="blog-swap" data-on={!done || undefined}>
        <Link01Icon size={16} />
      </span>
      <span className="blog-swap" data-on={done || undefined}>
        <Tick02Icon size={16} />
      </span>
      <span aria-live="polite" className="sr-only">
        {done ? "Link copied" : ""}
      </span>
    </button>
  );
}

/**
 * "All blogs" at the top left of a post, on the same line as the published date. It goes back one page when
 * the reader came from this site (so /blogs keeps its scroll place), else it opens /blogs.
 */
export function BlogBack({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <NextLink
      href="/blogs"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        let fromHere = false;
        try {
          fromHere = !!document.referrer && new URL(document.referrer).origin === location.origin;
        } catch {}
        if (fromHere && history.length > 1) {
          e.preventDefault();
          router.back();
        }
      }}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-md text-label-14 text-[var(--muted)] transition-colors hover:text-[var(--fg)]",
        className,
      )}
    >
      <ArrowLeft01Icon size={16} />
      All blogs
    </NextLink>
  );
}

/**
 * "On this page" for a blog post, on the right like every docs page, hanging from the bulb's wire. It reads
 * the post's own section headings (every H2 with an id), so a new post needs no list of its own.
 */
export function BlogToc() {
  const [sections, setSections] = useState<{ id: string; title: string }[]>([]);
  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>(".blog-prose h2[id]")].map((h) => ({ id: h.id, title: h.textContent?.trim() ?? "" }));
    setSections(found);
  }, []);
  return sections.length ? <Toc sections={sections} /> : null;
}
