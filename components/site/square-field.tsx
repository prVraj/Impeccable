"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/utils";
import { ease, noise, P, SHADES } from "./header-ascii";

// Site chrome: the same quiet mosaic of small gray squares as the page header, as a strip
// along the bottom of a framed box (the item preview and the install command).
//
// - It fills its parent (absolute, inset 0), so the parent sets the size and the corners.
// - Same tiles, shades, grays and drift as the header, so the page reads as one system.
// - Fades from the bottom up: full at the frame's bottom edge, nothing by the card, so it
//   merges into the frame with no edge of its own.
// - Paused off screen and in a hidden tab; reduced motion gets one still frame.

const CELL = 6; // px, tile + gap
const GAP = 1;
const FPS = 12;
const STEPS = 20;

const CSS = `
.square-field { --square-tile: var(--gray-300); --square-strength: 1; color: var(--square-tile); }
.dark .square-field { --square-tile: color-mix(in srgb, var(--gray-700) 60%, var(--gray-800)); --square-strength: 1; }
`;

export function SquareField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let rows = 0;
    let weight = new Float32Array(0);
    let grain = new Float32Array(0);
    let color = "";
    let strength = 1;
    let raf = 0;
    let last = 0;
    let visible = true;

    const readColor = () => {
      const st = getComputedStyle(canvas);
      color = st.color || "#d5d7da";
      strength = parseFloat(st.getPropertyValue("--square-strength")) || 1;
    };

    const measure = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      weight = new Float32Array(cols * rows);
      grain = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        const y = rows > 1 ? r / (rows - 1) : 0;
        // Nothing at the top (it melts into the frame under the card), full at the bottom edge.
        const v = ease(y);
        for (let c = 0; c < cols; c++) {
          weight[r * cols + c] = v;
          grain[r * cols + c] = (P[(c * 7 + r * 13) & 511] / 255 - 0.5) * 0.35;
        }
      }
      readColor();
      draw(last || 0);
    };

    const paths: Path2D[] = [];
    const draw = (t: number) => {
      ctx.clearRect(0, 0, cols * CELL, rows * CELL);
      for (let i = 0; i <= STEPS; i++) paths[i] = new Path2D();
      const size = CELL - GAP;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          const f = weight[k] * strength;
          const x = c * CELL;
          const y = r * CELL;
          const n =
            noise(x * 0.014 + t * 0.00006, y * 0.014 - t * 0.00002) * 0.6 +
            noise(x * 0.05 - t * 0.0001, y * 0.05 + t * 0.00005 + 40) * 0.4 +
            grain[k];
          const s = SHADES[Math.max(0, Math.min(SHADES.length - 1, Math.floor(n * SHADES.length)))];
          const b = Math.round(s * f * STEPS);
          if (b > 0) paths[b].rect(x, y, size, size);
        }
      }
      ctx.fillStyle = color;
      for (let i = 1; i <= STEPS; i++) {
        ctx.globalAlpha = i / STEPS;
        ctx.fill(paths[i]);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      draw(now);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduce.matches || !visible || document.hidden) {
        draw(last || 0);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(canvas);
    const mo = new MutationObserver(() => {
      readColor();
      draw(last || 0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);

    measure();
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <canvas
        ref={ref}
        aria-hidden="true"
        className={cx("square-field pointer-events-none absolute inset-0 size-full select-none", className)}
      />
    </>
  );
}
