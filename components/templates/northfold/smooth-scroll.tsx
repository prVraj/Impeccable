"use client";

/**
 * Smooth scrolling for the Northfold preview, our own code (no library). The mouse wheel and the
 * trackpad glide toward where you scrolled and land softly; in-page jumps ("Book a call", the menu)
 * travel with a calm ease. The page still scrolls natively underneath, so sticky cards, keyboard
 * scrolling, the scrollbar, find-in-page and focus all keep working; any of those simply takes over.
 *
 * Off for touch screens (their own scrolling is already smooth and must follow the finger) and for
 * reduced motion. A box that can scroll by itself (a menu sheet, a list) keeps its own wheel.
 */

import { useEffect } from "react";

/** How long the glide takes to close most of the gap: about 63% in TAU ms, settled in ~4×TAU. */
const TAU = 140;

type Api = { to: (y: number) => void };
let api: Api | null = null;

/** Glide to a scroll position. Returns false when smooth scrolling is off (the caller scrolls itself). */
export function smoothTo(y: number) {
  if (!api) return false;
  api.to(y);
  return true;
}

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** True when something between the pointer and the page can still scroll this way by itself. */
function innerCanScroll(from: EventTarget | null, dy: number) {
  let el = from instanceof Element ? from : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
      if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function SmoothScroll() {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (still.matches || !fine.matches) return;

    const root = document.documentElement;
    let target = window.scrollY;
    let current = window.scrollY;
    let wrote = -1; // the last position we set, to tell our scrolls from anyone else's
    let raf = 0;
    let last = 0;
    let tween: { from: number; to: number; start: number; dur: number } | null = null;

    const max = () => Math.max(0, root.scrollHeight - window.innerHeight);
    const clamp = (y: number) => Math.min(max(), Math.max(0, y));
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      tween = null;
      wrote = -1;
    };

    const frame = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 16.7;
      last = t;
      let done = false;
      if (tween) {
        const p = Math.min(1, (t - tween.start) / tween.dur);
        current = tween.from + (tween.to - tween.from) * ease(p);
        if (p >= 1) {
          current = target = tween.to;
          done = true;
        }
      } else {
        target = clamp(target);
        current += (target - current) * (1 - Math.exp(-dt / TAU));
        if (Math.abs(target - current) < 0.5) {
          current = target;
          done = true;
        }
      }
      wrote = current;
      window.scrollTo({ top: current, behavior: "instant" });
      if (done) {
        raf = 0;
        tween = null;
      } else raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!dy || innerCanScroll(e.target, dy)) return;
      e.preventDefault();
      if (!raf) current = target = window.scrollY;
      if (tween) {
        tween = null;
        target = current;
      }
      target = clamp(target + dy);
      run();
    };

    // Anyone else scrolling (keyboard, scrollbar, find, focus): stop gliding and follow them.
    const onScroll = () => {
      const y = window.scrollY;
      if (raf && wrote >= 0 && Math.abs(y - wrote) <= 2) return;
      stop();
      current = target = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (raf && !e.metaKey && !e.ctrlKey) stop();
    };
    const onResize = () => {
      target = clamp(target);
    };

    api = {
      to: (y) => {
        const to = clamp(y);
        const from = window.scrollY;
        const dist = Math.abs(to - from);
        if (dist < 1) return;
        stop();
        current = from;
        target = to;
        tween = { from, to, start: performance.now(), dur: Math.min(1400, Math.max(700, 500 + dist * 0.12)) };
        run();
      },
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      api = null;
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return null;
}
