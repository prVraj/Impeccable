"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * The scrolling list in the desktop side panel, which keeps its place when you
 * move to another page. Each page draws its own sidebar (DocsLayout sits in the
 * page, not in a shared layout, because /components uses it too), so without
 * this every click would draw a fresh list scrolled to the top.
 * Where you were is kept for this tab (sessionStorage), and in memory when
 * storage is blocked, like the open and closed groups in group-state.ts.
 * If the page you land on (by search or Previous / Next) is out of view, the
 * list scrolls just enough to show it.
 */

const KEY = "impeccable:side-scroll";
let memory: number | null = null;

function saved(): number {
  if (memory != null) return memory;
  try {
    return Number(sessionStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export function SideScroll({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const restore = () => {
      el.scrollTop = saved();
      // Show the current page's link if it sits outside the visible part of the list.
      const active = el.querySelector<HTMLElement>('[aria-current="page"]');
      if (active) {
        const box = el.getBoundingClientRect();
        const link = active.getBoundingClientRect();
        if (link.top < box.top || link.bottom > box.bottom) active.scrollIntoView({ block: "nearest" });
      }
    };
    restore();
    // On a fresh load the remembered closed groups close right after the first paint,
    // which changes the list's height, so set the place once more after that.
    const raf = requestAnimationFrame(restore);

    // Scroll events come at most once a frame, so saving on each one is cheap.
    const onScroll = () => {
      memory = el.scrollTop;
      try {
        sessionStorage.setItem(KEY, String(memory));
      } catch {
        // Storage blocked (private mode): memory still holds it for this visit.
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
