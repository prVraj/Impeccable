"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";
import { scrollToElement } from "@/lib/scroll";

/** The bulb the list hangs from: in the docs tab, or in a blog post's top bar. */
const BULB = '.sheet button[aria-label="Switch between light and dark"], .blog-bar button[aria-label="Switch between light and dark"]';

/** "On this page" list that highlights the section you're reading. */
export function Toc({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  // While a click scroll runs, keep the clicked item lit instead of flicking
  // through every section on the way.
  const scrolling = useRef(false);
  // The section you're reading is the last one whose heading has passed a line 30% down the screen. Worked
  // out on scroll (one check per frame), so it is right even after a big jump or a fast fling.
  useEffect(() => {
    let frame = 0;
    const pick = () => {
      frame = 0;
      if (scrolling.current) return;
      const line = window.innerHeight * 0.3;
      let current = sections[0]?.id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      // At the very bottom the last section counts, even if its heading never reaches the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1)?.id ?? current;
      setActive(current);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(pick));
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  // Line the list's left line up with the bulb's wire, so the list hangs from the same line as the bulb.
  // The bulb never moves: the list's right margin changes instead. The CSS default (38px) is already close,
  // so this only corrects a few pixels after the page loads and whenever the tab or window changes size.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const aside = root.current?.closest("aside");
    if (!aside) return;
    const align = () => {
      const bulb = document.querySelector<HTMLElement>(BULB);
      const box = bulb?.getBoundingClientRect();
      if (!box || !box.width || getComputedStyle(aside).display === "none") return;
      const wire = box.left + box.width / 2;
      const margin = parseFloat(getComputedStyle(aside).marginRight) || 0;
      const left = aside.getBoundingClientRect().left;
      aside.style.marginRight = `${Math.max(0, margin + left - wire + 0.5)}px`;
    };
    // The tab's width changes after load (fonts, and Search showing ⌘K or Ctrl K), which moves the bulb.
    const tab = document.querySelector(BULB)?.closest(".pointer-events-auto, .blog-bar");
    const ro = new ResizeObserver(align);
    if (tab) ro.observe(tab);
    align();
    document.fonts?.ready.then(align);
    window.addEventListener("resize", align);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", align);
    };
  }, []);

  // The purple marker is one line that slides from section to section (calm, not a jump), instead of
  // each item switching its own border on and off.
  const list = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<{ top: number; height: number } | null>(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const measure = () => {
      const el = list.current?.querySelector<HTMLElement>(`a[data-id="${CSS.escape(active ?? "")}"]`);
      if (el) setMark({ top: el.offsetTop, height: el.offsetHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, sections]);
  useEffect(() => {
    // The first placement doesn't slide in from the top; only later moves do.
    if (mark && !placed.current) requestAnimationFrame(() => (placed.current = true));
  }, [mark]);

  return (
    <div ref={root}>
      <style>{TOC_CSS}</style>
      {/* Two levels, on the site's type scale: the label is a 14px semibold heading with extra room under
          it, the sections are 14px medium, and the one you're reading turns dark with the purple line. */}
      <p className="mb-5 text-label-14 font-semibold text-[var(--fg)]">On this page</p>
      <ul ref={list} className="toc-list space-y-0.5 border-l border-[var(--line)]">
        {mark && (
          <span
            className="toc-mark"
            data-slide={placed.current || undefined}
            style={{ transform: `translateY(${mark.top}px)`, height: mark.height }}
            aria-hidden="true"
          />
        )}
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              data-id={s.id}
              aria-current={active === s.id ? "location" : undefined}
              onClick={(e) => {
                const el = document.getElementById(s.id);
                if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                setActive(s.id);
                scrolling.current = true;
                history.pushState(null, "", `#${s.id}`);
                scrollToElement(el, () => (scrolling.current = false));
              }}
              className={cx(
                "-ml-px block border-l border-transparent py-1 pl-4 text-label-14 font-medium transition-colors duration-300",
                active === s.id ? "font-semibold text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]",
              )}
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Plain CSS, so a running pnpm dev picks it up. The marker slides 500ms, easing in and out like a slider; reduced motion jumps. */
const TOC_CSS = `
.toc-list { position: relative; }
.toc-mark { position: absolute; left: -1px; top: 0; width: 1px; background: var(--accent); pointer-events: none; }
.toc-mark[data-slide] { transition: transform 500ms cubic-bezier(0.45, 0, 0.2, 1), height 500ms cubic-bezier(0.45, 0, 0.2, 1); }
@media (prefers-reduced-motion: reduce) { .toc-mark[data-slide] { transition: none; } }
`;
