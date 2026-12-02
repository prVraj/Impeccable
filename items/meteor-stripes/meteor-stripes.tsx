"use client";

/**
 * Meteor Stripes, from Impeccable.
 *
 * A very faint background of thin diagonal stripes with meteor showers. For
 * 10 seconds, 3 to 5 tiny shooting stars are on screen at once: they come in
 * one by one, each on its own stripe and spread out across the box, slide along
 * that exact stripe in its own direction with a short fading tail for about 3
 * seconds, slow a little and fade away. Then the stripes rest, empty, for 2
 * seconds, and the next shower starts. A star never leaves its stripe.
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
  /** How many stars: 1 keeps 3 to 5 on screen during a shower, 2 twice as many, 0 turns them off. */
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
const DUR_MIN = 2.6; // s: a star is on screen this long at least
const DUR_MAX = 3.4; // s: and this long at most, so about 3 seconds each
const RUN_MIN = 260; // px: shortest run along a stripe
const RUN_MAX = 480; // px: longest run
const EASE = 1.6; // how much a star slows toward the end of its run (1 = not at all)
const FADE_IN = 0.14; // share of the run spent lighting up
const FADE_OUT = 0.35; // share of the run spent fading away, at the end
const SHOWER_MS = 10_000; // a meteor shower lasts this long: the last star has faded by then
const REST_MS = 2_000; // then the stripes rest, empty, for this long, and the next shower starts
const COUNT_MIN = 3; // each shower keeps 3 to 5 stars on screen at once (picked per shower)
const COUNT_MAX = 5;
const STAGGER_MIN = 450; // ms: stars come in one by one, at least this far apart
const STAGGER_MAX = 900; // ms: and at most this far apart
const LEAVE_S = 0.6; // s: a star this close to its end counts as gone, so its replacement starts while it fades
const PICKS = 16; // spots tried for each new star; the one farthest from the others wins, so they spread out
const MAX_STARS = 12; // never more than this many at once, whatever the density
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
type Star = { x0: number; y0: number; run: number; tail: number; t: number; dur: number };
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
    let raf = 0, last = 0, visible = false, ready = false;
    // The shower clock: ms since this shower started, how many stars it keeps up, and when the next may come.
    let clock = 0, target = 0, nextAt = 0;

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

    /** Where a star's run is centred, for keeping stars apart. */
    const middle = (s: Star) => {
      const dx = dirX(), half = s.run / 2;
      return { x: s.x0 + dx * half, y: s.y0 - dx * half };
    };

    /** A new star on its own stripe, placed so its whole run stays in the box, as far from the other stars as it can be. */
    const spawn = (dur: number) => {
      if (stars.length >= MAX_STARS || w < 8 || h < 8) return;
      // A run never longer than the longest stripe in the box, so small boxes keep their stars too.
      const run = Math.min(rand(RUN_MIN, RUN_MAX), 0.9 * Math.min(w, h) * Math.SQRT2);
      const dx = dirX(), pad = 0.05;
      const inBox = (px: number, py: number) => px >= -pad * w && px <= (1 + pad) * w && py >= -pad * h && py <= (1 + pad) * h;
      const others = stars.map((o) => ({ ...middle(o), c: Math.round(o.x0 + o.y0) }));
      let best: { x: number; y: number } | null = null, bestScore = -Infinity;
      for (let i = 0; i < PICKS; i++) {
        let x = rand(-pad * w, (1 + pad) * w), y = rand(-pad * h, (1 + pad) * h);
        // Snap onto the nearest stripe, sliding along x - y so the spot stays where it was picked.
        const c = c0 + Math.round((x + y - c0) / G) * G;
        const shift = (c - (x + y)) / 2;
        x += shift;
        y += shift;
        // The whole run on screen, so every star is seen for its full time.
        let score = inBox(x, y) && inBox(x + dx * run, y - dx * run) ? 0 : -1e9;
        // Never on a stripe another star is on, and as far from the others as possible, so they don't gather on one side.
        const mx = x + (dx * run) / 2, my = y - (dx * run) / 2;
        let near = Infinity;
        for (const o of others) {
          if (Math.abs(o.c - Math.round(x + y)) < G / 2) score -= 1e6;
          near = Math.min(near, Math.hypot(o.x - mx, o.y - my));
        }
        score += others.length ? near : Math.random();
        if (score > bestScore) {
          bestScore = score;
          best = { x, y };
        }
      }
      if (!best) return;
      stars.push({ x0: best.x, y0: best.y, run, tail: rand(TAIL_MIN, TAIL_MAX), t: 0, dur });
    };

    /** A fresh shower: how many stars it keeps on screen, and its first star right away. */
    const newShower = () => {
      const d = opts.current.density;
      target = d <= 0 ? 0 : Math.max(1, Math.min(MAX_STARS, Math.round((COUNT_MIN + Math.floor(Math.random() * (COUNT_MAX - COUNT_MIN + 1))) * d)));
      nextAt = 0;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(64, last ? now - last : 16) / 1000;
      last = now;
      // Showers: SHOWER_MS of stars coming in one by one, then REST_MS of empty stripes, again and again.
      clock += dt * 1000;
      if (clock >= SHOWER_MS + REST_MS) {
        clock = 0;
        newShower();
      }
      // A star in its last LEAVE_S seconds is already fading, so the next one may start: the count on screen stays steady.
      const staying = stars.filter((st) => st.t < st.dur - LEAVE_S).length;
      if (target > 0 && staying < target && clock >= nextAt) {
        const dur = rand(DUR_MIN, DUR_MAX);
        // Only stars that will have faded before the shower ends, so the rest is really empty.
        if (clock + dur * 1000 <= SHOWER_MS) {
          spawn(dur);
          nextAt = clock + rand(STAGGER_MIN, STAGGER_MAX);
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

    const running = () => ready && visible && !still && !document.hidden && (opts.current.density > 0 || stars.length > 0);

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
      // Coming back starts with a fresh shower.
      clock = 0;
      newShower();
    };

    const paintAll = () => {
      if (!ready) return;
      layout();
      readColor();
      drawLines();
      // Stars already running keep their stripe only if the stripes did not move; simplest is to let them go.
      stars = [];
      clearAll();
      newShower();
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
