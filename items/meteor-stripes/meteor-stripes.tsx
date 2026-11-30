"use client";

/**
 * Meteor Stripes, from Impeccable.
 *
 * A very faint background of thin diagonal stripes. Now and then a tiny
 * shooting star runs down one of the stripes: it lights up out of nowhere,
 * slides along that exact stripe in the stripe's own direction with a short
 * fading tail, slows a little and fades away. It never leaves its stripe.
 *
 * It sits behind whatever you put inside it. It is never selectable, never
 * catches a click, and is hidden from screen readers.
 *
 * No packages. Two canvases: the stripes are drawn once (again only on resize or
 * a theme change), and only the small boxes around the stars are redrawn each
 * frame. Stars only run while the box is near the screen and the tab is open.
 * With reduced motion the stripes stay and the stars are off.
 */

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

export type MeteorStripesDirection = "down" | "up";

export type MeteorStripesProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> & {
  /** Which way the stars run along the stripes: "down" falls from the top right to the bottom left, "up" rises the other way. */
  direction?: MeteorStripesDirection;
  /** Distance between stripes, in px, measured straight across the box. */
  gap?: number;
  /** How many stars: 1 is the default, 2 twice as many, 0 turns them off. Always scaled to the size of the box. */
  density?: number;
  /** Color of the stripes and the stars. Stripes are drawn at 7% of it, stars at up to 70%. Any CSS color, including var(--…). Default: the text color. */
  color?: string;
  /** Your content. It sits above the stripes and works as normal. */
  children?: ReactNode;
};

/* ---------- tuning (the design: keep as written) ---------- */

const LINE_W = 1; // px: thickness of a stripe, and of a star's tail
const LINE_A = 0.07; // how strong a stripe is (share of its color)
const STAR_A = 0.7; // how strong a star's head is
const HEAD_R = 1.1; // px: radius of a star's head
const GLOW_R = 3.5; // px: soft glow around the head, small enough to stay on its stripe
const GLOW_A = 0.3; // how strong that glow is
const TAIL_MIN = 56; // px: shortest tail
const TAIL_MAX = 120; // px: longest tail
const SPEED_MIN = 220; // px/s: slowest star, at the start of its run
const SPEED_MAX = 380; // px/s: fastest star
const RUN_MIN = 150; // px: shortest run along a stripe
const RUN_MAX = 340; // px: longest run
const EASE = 1.6; // how much a star slows toward the end of its run (1 = not at all)
const FADE_IN = 0.14; // share of the run spent lighting up
const FADE_OUT = 0.45; // share of the run spent fading away, at the end
const RATE = 1.2; // stars per second for a 1280 x 720 box at density 1 (it follows the square root of the area, so small boxes stay lively)
const RATE_MIN = 0.4; // stars per second, however small the box
const FIRST_MS = 500; // the first star comes this soon after the box appears
const MAX_STARS = 8; // never more than this many at once
const MAX_PIXELS = 8_000_000; // canvas size budget; a very large box draws a little softer instead of running out of memory

const CSS = `
:where(.ims) { position: relative; isolation: isolate; }
.ims-layer { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.ims-layer canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; pointer-events: none; }`;

/* ---------- small helpers ---------- */

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

type RGBA = [number, number, number, number];

/** Any CSS color as [r, g, b, a], worked out by painting it, so every color format works (rgb, oklch, color()...). */
let probe: CanvasRenderingContext2D | null = null;
function toRgba(color: string): RGBA {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return [128, 128, 128, 1];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#808080";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

/** One star: it runs along the stripe x + y = c, from (x0, y0), `run` px in total. */
type Star = { x0: number; y0: number; run: number; tail: number; v: number; t: number; dur: number };
type Box = { x0: number; y0: number; x1: number; y1: number };

/* ---------- the background ---------- */

export function MeteorStripes({
  direction = "down",
  gap = 12,
  density = 1,
  color,
  className,
  children,
  ...rest
}: MeteorStripesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  const refresh = useRef<() => void>(() => {});

  // Props the running code reads without starting over.
  const opts = useRef({ direction, gap, density, color });
  opts.current = {
    direction: direction === "up" ? "up" : "down",
    gap: num(gap, 12, 4, 200),
    density: num(density, 1, 0, 10),
    color,
  };

  useEffect(() => {
    refresh.current();
  }, [direction, gap, density, color]);

  useEffect(() => {
    const root = rootRef.current, layer = layerRef.current;
    const lines = linesRef.current, sky = starsRef.current;
    if (!root || !layer || !lines || !sky) return;
    const lctx = lines.getContext("2d"), ctx = sky.getContext("2d");
    if (!lctx || !ctx) return;

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let still = reduceMq.matches; // reduced motion: stripes only, no stars

    let w = 0, h = 0, dpr = 1, G = 12, c0 = 0;
    let rgb = "128 128 128", alpha = 1;
    let sprite: HTMLCanvasElement | null = null;
    let stars: Star[] = [];
    let drawn: Box[] = [];
    let raf = 0, last = 0, visible = false, ready = false, nextIn = FIRST_MS;

    const readColor = () => {
      layer.style.color = opts.current.color ?? "";
      const [r, g, b, a] = toRgba(getComputedStyle(layer).color);
      layer.style.color = "";
      rgb = `${r} ${g} ${b}`;
      alpha = a;
      // One soft round glow, drawn once and stamped under each head.
      sprite ??= document.createElement("canvas");
      sprite.width = sprite.height = 32;
      const s = sprite.getContext("2d");
      if (s) {
        const grad = s.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, `rgb(${rgb} / ${a})`);
        grad.addColorStop(0.45, `rgb(${rgb} / ${a * 0.3})`);
        grad.addColorStop(1, `rgb(${rgb} / 0)`);
        s.clearRect(0, 0, 32, 32);
        s.fillStyle = grad;
        s.fillRect(0, 0, 32, 32);
      }
    };

    const layout = () => {
      w = root.offsetWidth;
      h = root.offsetHeight;
      // The gap is measured straight across the stripes; along the top edge that is gap x √2.
      G = opts.current.gap * Math.SQRT2;
      const want = Math.min(window.devicePixelRatio || 1, 2);
      dpr = w * h * want * want > MAX_PIXELS ? Math.max(0.5, Math.sqrt(MAX_PIXELS / Math.max(1, w * h))) : want;
      const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
      for (const c of [lines, sky]) {
        if (c.width !== cw) c.width = cw;
        if (c.height !== ch) c.height = ch;
      }
      // Stripes are centred in the box, so they look the same at both sides.
      c0 = ((w + h) / 2) % G;
    };

    /** The stripes: x + y = c0 + k * G, edge to edge. */
    const drawLines = () => {
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.clearRect(0, 0, lines.width, lines.height);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.strokeStyle = `rgb(${rgb} / ${(alpha * LINE_A).toFixed(3)})`;
      lctx.lineWidth = LINE_W;
      lctx.beginPath();
      for (let c = c0 - G; c <= w + h + G; c += G) {
        lctx.moveTo(c + 1, -1);
        lctx.lineTo(-1, c + 1);
      }
      lctx.stroke();
    };

    // Where a star's head is, how long its tail is right now, and how bright it is.
    const dirX = () => (opts.current.direction === "up" ? 1 : -1) / Math.SQRT2;
    const state = (s: Star) => {
      const p = Math.min(1, s.t / s.dur);
      const d = s.run * (1 - (1 - p) ** EASE); // eases out: quick start, slows into the end
      const dx = dirX();
      const hx = s.x0 + dx * d, hy = s.y0 - dx * d;
      const tail = Math.min(s.tail, d); // the tail grows out of the head as it starts
      const a = p < FADE_IN ? p / FADE_IN : p > 1 - FADE_OUT ? (1 - p) / FADE_OUT : 1;
      const k = a * a * (3 - 2 * a); // soft in and out
      return { hx, hy, tx: hx - dx * tail, ty: hy + dx * tail, k };
    };

    const starBox = (s: Star): Box => {
      const { hx, hy, tx, ty } = state(s);
      const m = GLOW_R + 2;
      return { x0: Math.min(hx, tx) - m, y0: Math.min(hy, ty) - m, x1: Math.max(hx, tx) + m, y1: Math.max(hy, ty) + m };
    };

    const clearBox = (b: Box) => {
      const X0 = Math.max(0, Math.floor(b.x0 * dpr)), Y0 = Math.max(0, Math.floor(b.y0 * dpr));
      const X1 = Math.min(sky.width, Math.ceil(b.x1 * dpr)), Y1 = Math.min(sky.height, Math.ceil(b.y1 * dpr));
      if (X1 > X0 && Y1 > Y0) ctx.clearRect(X0, Y0, X1 - X0, Y1 - Y0);
    };

    const clearAll = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, sky.width, sky.height);
      drawn = [];
    };

    const drawStar = (s: Star) => {
      const { hx, hy, tx, ty, k } = state(s);
      if (k <= 0.002) return;
      const a = alpha * STAR_A * k;
      if (Math.abs(hx - tx) > 0.01) {
        const grad = ctx.createLinearGradient(hx, hy, tx, ty);
        grad.addColorStop(0, `rgb(${rgb} / ${a.toFixed(3)})`);
        grad.addColorStop(0.25, `rgb(${rgb} / ${(a * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgb(${rgb} / 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = LINE_W;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      if (sprite) {
        ctx.globalAlpha = GLOW_A * k;
        ctx.drawImage(sprite, hx - GLOW_R, hy - GLOW_R, GLOW_R * 2, GLOW_R * 2);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = `rgb(${rgb} / ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, HEAD_R, 0, Math.PI * 2);
      ctx.fill();
    };

    /** A new star on a random stripe, somewhere in the box (a little past the edges too, so some slide in). */
    const spawn = () => {
      if (stars.length >= MAX_STARS || w < 8 || h < 8) return;
      const run = rand(RUN_MIN, RUN_MAX);
      let x = rand(-0.1 * w, 1.1 * w), y = rand(-0.1 * h, 1.1 * h);
      // Snap onto the nearest stripe, sliding along x - y so the spot stays where it was picked.
      const c = c0 + Math.round((x + y - c0) / G) * G;
      const shift = (c - (x + y)) / 2;
      x += shift;
      y += shift;
      const v = rand(SPEED_MIN, SPEED_MAX);
      // An eased run of `run` px that starts at v px/s lasts EASE * run / v.
      stars.push({ x0: x, y0: y, run, tail: rand(TAIL_MIN, TAIL_MAX), v, t: 0, dur: (EASE * run) / v });
    };

    const rate = () => {
      const d = opts.current.density;
      if (d <= 0) return 0;
      return Math.max(RATE_MIN, RATE * Math.sqrt((w * h) / (1280 * 720))) * d;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(64, last ? now - last : 16) / 1000;
      last = now;
      // New stars arrive at random, on average `rate` a second.
      const r = rate();
      if (r > 0) {
        nextIn -= dt * 1000;
        while (nextIn <= 0) {
          spawn();
          nextIn += Math.max(120, (-Math.log(1 - Math.random()) / r) * 1000);
        }
      }
      for (const s of stars) s.t += dt;
      stars = stars.filter((s) => s.t < s.dur);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const b of drawn) clearBox(b);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawn = stars.map(starBox);
      for (const s of stars) drawStar(s);
      if (running()) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const running = () => ready && visible && !still && !document.hidden && (rate() > 0 || stars.length > 0);

    const wake = () => {
      if (!raf && running()) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      stars = [];
      clearAll();
    };

    const paintAll = () => {
      if (!ready) return;
      layout();
      readColor();
      drawLines();
      // Stars already running keep their stripe only if the stripes did not move; simplest is to let them go.
      stars = [];
      clearAll();
      nextIn = Math.min(nextIn, FIRST_MS);
      if (still) stop();
      wake();
    };

    // Browser zoom changes the pixel ratio without changing the box size.
    let lastDpr = window.devicePixelRatio;
    const onResize = () => {
      if (window.devicePixelRatio !== lastDpr) {
        lastDpr = window.devicePixelRatio;
        paintAll();
      }
    };
    const onReduce = () => {
      still = reduceMq.matches;
      if (still) stop();
      else wake();
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    };

    window.addEventListener("resize", onResize);
    reduceMq.addEventListener("change", onReduce);
    document.addEventListener("visibilitychange", onVisibility);

    // Draws only once it comes near the screen; stars only run while it is there.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !ready) {
          ready = true;
          paintAll();
        }
        if (!visible) stop();
        else wake();
      },
      { rootMargin: "100px" },
    );
    io.observe(root);

    let lastW = -1, lastH = -1;
    const ro = new ResizeObserver(() => {
      if (root.offsetWidth === lastW && root.offsetHeight === lastH) return;
      lastW = root.offsetWidth;
      lastH = root.offsetHeight;
      paintAll();
    });
    ro.observe(root);

    // Colors follow the theme: a class or data-theme change on the page, or the system switching.
    const mo = new MutationObserver(paintAll);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const darkMq = matchMedia("(prefers-color-scheme: dark)");
    darkMq.addEventListener("change", paintAll);

    refresh.current = paintAll;

    return () => {
      refresh.current = () => {};
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      reduceMq.removeEventListener("change", onReduce);
      document.removeEventListener("visibilitychange", onVisibility);
      darkMq.removeEventListener("change", paintAll);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className={className ? `ims ${className}` : "ims"} {...rest}>
      <style>{CSS}</style>
      <div ref={layerRef} className="ims-layer" aria-hidden="true">
        <canvas ref={linesRef} width={0} height={0} />
        <canvas ref={starsRef} width={0} height={0} />
      </div>
      {children}
    </div>
  );
}

export default MeteorStripes;
