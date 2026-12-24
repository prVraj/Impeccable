"use client";

/**
 * Liquid loader, from Impeccable.
 *
 * A slim progress bar that fills from the left with liquid. The edge rolls in
 * small waves behind a thin bright line, a little higher while it moves fast,
 * and slow pools of light drift deeper inside.
 *
 * What is loading sits above the bar, the percentage inside it at the right,
 * where the fill goes quiet so the number stays easy to read. At 100 a soft
 * light crosses the bar and the fill settles into its deeper color.
 *
 * No packages: plain CSS for the bar and the text, and one canvas for the
 * fill. The canvas only draws while the bar is on screen and the tab is
 * visible.
 */

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";

export type LiquidLoaderProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> & {
  /** Progress from 0 to 100. Leave it out and the bar loops on its own. */
  value?: number;
  /** What is loading, above the bar. Pass "" to hide it. Default: "Loading". */
  label?: string;
  /** Shows the percentage inside the bar, at the right. Default: true. */
  showValue?: boolean;
  /** The color of the fill. Any CSS color, including var(--…). */
  color?: string;
  /** How tall the bar is, in px, 28 to 96. Default: 40. */
  height?: number;
  /** Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000. Default: 8000. */
  duration?: number;
  /** Runs each time the bar reaches 100. */
  onComplete?: () => void;
};

/* ---------- the design: keep as written ---------- */

type RGB = [number, number, number];

const PALETTE = ["#07163c", "#0a74ff", "#3fdcff"]; // deep (far behind the edge), base, and bright (at the edge)
const EDGE = 6; // half the width of the uneven edge, in px at the default height
const SETTLE_MS = 300; // how softly the fill catches up with a new value
const MAX_SPEED = 0.5; // the fill never moves faster than this share of the bar a second
const MIN_SPEED = 0.06; // and never crawls slower than this, so it lands instead of creeping
const FINISH_MS = 900; // at 100 the fill settles into its deeper color
const SWEEP_MS = 1100; // while a soft light crosses the bar
const QUIET = 0.6; // how much of the fill fades away behind the number
const RUN: [number, number][] = [
  [0, 0],
  [0.05, 0],
  [0.2, 19],
  [0.27, 21],
  [0.42, 41],
  [0.5, 44],
  [0.64, 66],
  [0.71, 68],
  [0.86, 90],
  [0.91, 92],
  [1, 100],
]; // looping only: [share of duration, value]; calm pushes with short rests
const REST_MS = 2200; // looping only: the full bar rests this long
const OUT_MS = 240; // looping only: then the fill leaves quickly...
const IN_MS = 640; // ...and the next fill fades in slowly

/* ---------- small helpers ---------- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const BLACK: RGB = [6, 7, 12];
const WHITE: RGB = [255, 255, 255];
/** How light a color looks, 0 to 1. */
const light = (c: RGB) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
const isColor = (color: string) => typeof CSS === "undefined" || !CSS.supports || CSS.supports("color", color);
/** Where the loop sits at a share of its run. */
const runAt = (t: number) => {
  for (let i = 1; i < RUN.length; i++) {
    const [t1, v1] = RUN[i];
    const [t0, v0] = RUN[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * easeInOut((t - t0) / (t1 - t0));
  }
  return 100;
};

/* ---------- the fill ---------- */

/** Everything the fill needs to draw one frame, in CSS px. */
type Frame = {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** Size of the details: 1 at the default height. */
  k: number;
  /** Where the middle of the edge is. */
  x: number;
  /** Half the width of the edge. */
  edge: number;
  /** Seconds, only while it is running. */
  t: number;
  /** How fast the edge moves, 0 to 1. */
  push: number;
  deep: RGB;
  base: RGB;
  bright: RGB;
};

/** A body of liquid with light moving inside it and a bright, rolling edge. */
function drawLiquid({ ctx, W, H, k, x, edge, t, push, deep, base, bright }: Frame) {
  const swell = edge * (0.6 + push * 0.4);
  const wave = (y: number, lag: number) =>
    swell *
    (Math.sin(y / (5.4 * k) + t * 1.5 - lag) * 0.46 +
      Math.sin(y / (10.5 * k) - t * 1.05 + 1.7 - lag) * 0.42 +
      Math.sin(y / (3.4 * k) + t * 2 + lag) * 0.12);
  const body = (shift: number, lag: number) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let y = 0; y <= H + 1; y++) ctx.lineTo(x + shift + wave(y, lag), y);
    ctx.lineTo(0, H + 1);
    ctx.closePath();
  };
  // A thin sheet runs a little ahead of the body.
  body(2.5 * k + push * 2.5 * k, 0.9);
  ctx.fillStyle = rgba(bright, 0.32);
  ctx.fill();
  ctx.save();
  body(0, 0);
  ctx.clip();
  // The light reaches less far back while there is little fill, so the deep end always shows.
  const reach = 120 * k * clamp(x / (150 * k), 0.35, 1);
  const depth = ctx.createLinearGradient(x - reach, 0, x + edge, 0);
  depth.addColorStop(0, rgba(deep));
  depth.addColorStop(0.55, rgba(mix(deep, base, 0.72)));
  depth.addColorStop(0.82, rgba(mix(base, bright, 0.2)));
  depth.addColorStop(1, rgba(bright));
  ctx.fillStyle = depth;
  ctx.fillRect(0, 0, W, H);
  // Slow pools of light, deeper in.
  for (let i = 0; i < 6; i++) {
    const px = x - (30 + i * 74) * k + Math.sin(t * 0.5 + i * 2.1) * 16 * k;
    const py = H * (0.5 + 0.42 * Math.sin(t * 0.37 + i * 1.9));
    const pr = (32 + 8 * Math.sin(t * 0.6 + i)) * k;
    if (px + pr < 0) continue;
    const pool = ctx.createRadialGradient(px, py, 0, px, py, pr);
    pool.addColorStop(0, rgba(mix(base, bright, 0.15), 0.42));
    pool.addColorStop(1, rgba(base, 0));
    ctx.fillStyle = pool;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  ctx.restore();
  // The lit rim.
  ctx.beginPath();
  for (let y = -1; y <= H + 1; y++) ctx.lineTo(x + wave(y, 0) - 0.5 * k, y);
  ctx.strokeStyle = rgba(mix(bright, WHITE, 0.45), 0.8);
  ctx.lineWidth = 1.1 * k;
  ctx.stroke();
}

const STYLE = `
:where(.lql-root){display:block;width:100%;color:inherit;font:inherit}
.lql-label{margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:1.6;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.lql-bar{--lql-tint:#888;position:relative;isolation:isolate;height:var(--lql-h);border-radius:8px;overflow:hidden;clip-path:inset(0 round 8px);background:color-mix(in oklab,var(--lql-tint) 6%,color-mix(in oklab,currentColor 6%,transparent))}
.lql-bar::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px color-mix(in oklab,currentColor 10%,transparent);pointer-events:none}
.lql-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit;transition:opacity .64s cubic-bezier(.22,1,.36,1)}
.lql-canvas.lql-gone{opacity:0;transition:opacity .24s cubic-bezier(.4,0,1,1)}
.lql-value{position:absolute;top:50%;right:14px;transform:translateY(-50%);font-size:clamp(13px,calc(var(--lql-h) * .36),24px);line-height:1;font-weight:600;font-variant-numeric:tabular-nums}
.lql-probe{position:absolute;width:0;height:0;overflow:hidden;visibility:hidden}
@media (prefers-reduced-motion: reduce){.lql-canvas,.lql-canvas.lql-gone{transition:none}}
`;

/* ---------- the loader ---------- */

export function LiquidLoader({
  value,
  label = "Loading",
  showValue = true,
  color,
  height,
  duration,
  onComplete,
  className,
  style,
  ...rest
}: LiquidLoaderProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);

  const H = Math.round(num(height, 40, 28, 96));
  const looping = typeof value !== "number" || !Number.isFinite(value);
  const target = looping ? 0 : clamp(value as number, 0, 100);
  // The canvas loop writes the number from here on, so React only sets the first one.
  const [firstValue] = useState(`${Math.floor(target)}%`);

  // Everything the frame loop reads, kept fresh without restarting it.
  const props = { target, looping, color, onComplete, run: num(duration, 8000, 3000, 30000) };
  const live = useRef(props);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => {
    live.current = props;
    wakeRef.current();
  });

  useEffect(() => {
    const bar = barRef.current;
    const canvas = canvasRef.current;
    const probe = probeRef.current;
    const ctx = canvas?.getContext("2d");
    const small = document.createElement("canvas");
    const smallCtx = small.getContext("2d", { willReadFrequently: true });
    const quiet = document.createElement("canvas");
    const quietCtx = quiet.getContext("2d");
    if (!bar || !canvas || !probe || !ctx || !smallCtx || !quietCtx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches;

    /* Colors: read through the page, so var(--…) and any color format work. */
    const read = (css: string): RGB => {
      probe.style.color = "";
      probe.style.color = css;
      small.width = small.height = 1;
      smallCtx.fillStyle = "#000";
      smallCtx.fillStyle = getComputedStyle(probe).color;
      smallCtx.fillRect(0, 0, 1, 1);
      const d = smallCtx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    let colorKey = "";
    let deep: RGB = BLACK;
    let base: RGB = BLACK;
    let bright: RGB = WHITE;
    const readColors = () => {
      // A color the browser can't read falls back to the loader's own.
      const color = live.current.color && isColor(live.current.color) ? live.current.color : "";
      probe.style.color = "";
      const ink = getComputedStyle(probe).color;
      if (color) probe.style.color = color;
      const key = `${ink}|${color ? getComputedStyle(probe).color : ""}`;
      if (key === colorKey) return;
      colorKey = key;
      const [r, g, b] = read("");
      const darkText = light([r, g, b]) < 0.5;
      if (color) {
        base = read(color);
        // Very pale or very dark colors move toward the middle, so the number always stands out.
        const l = light(base);
        const most = darkText ? 0.8 : 0.55;
        const least = darkText ? 0.3 : 0.16;
        if (l > most) base = mix(base, BLACK, 1 - most / l);
        else if (l < least) base = mix(base, WHITE, (least - l) / (1 - l));
        deep = mix(base, BLACK, 0.72);
        bright = mix(base, WHITE, 0.6);
      } else {
        [deep, base, bright] = PALETTE.map(read);
      }
      bar.style.setProperty("--lql-tint", rgba(base));
      if (darkText) {
        // On a light page it runs the other way: pale far behind the edge, full color at it.
        const strong = base;
        deep = mix(strong, WHITE, 0.68);
        base = mix(strong, WHITE, 0.34);
        bright = mix(strong, BLACK, 0.04);
      }
    };

    /* Size: layout px, so a scaled or zoomed parent never stretches it. */
    let W = 1;
    let h = 1;
    let dpr = 1;
    const resize = () => {
      W = Math.max(1, bar.clientWidth);
      h = Math.max(1, bar.clientHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(h * dpr);
      // The quiet place behind the number: a soft shape that rubs the fill out.
      quiet.width = Math.round(W);
      quiet.height = Math.round(h);
      const box = bar.getBoundingClientRect();
      const zoom = box.width / W || 1;
      const b = valueRef.current?.getBoundingClientRect();
      if (!b || !b.width) return;
      quietCtx.shadowColor = `rgba(0,0,0,${QUIET})`;
      quietCtx.shadowBlur = 16;
      // Draw the shape itself off the canvas, so only its soft shadow lands.
      quietCtx.shadowOffsetX = quiet.width * 2;
      quietCtx.fillRect((b.left - box.left) / zoom - 6 - quiet.width * 2, -24, b.width / zoom + 12, h + 48);
    };

    /* State. The clock only runs while the bar is drawn, so a pause never skips anything. */
    let clock = 0;
    let shown = live.current.looping ? 0 : live.current.target / 100;
    let push = 0;
    let wasLooping = live.current.looping;
    let phase: "run" | "rest" | "out" = "run";
    let phaseAt = 0;
    let doneAt = -1;
    let frames = 0;
    let written = "";

    const draw = () => {
      const k = h / 40;
      const edge = EDGE * k;
      const done = doneAt < 0 ? 0 : still ? 1 : easeOut(clamp01((clock - doneAt) / FINISH_MS));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, h);
      if (shown <= 0) return;
      // The edge sits at the real progress; only at the two ends it tucks fully out of view.
      const tuck = edge * 1.5;
      const x = shown * W - tuck * (1 - clamp01(shown / 0.08)) + tuck * clamp01((shown - 0.92) / 0.08);
      drawLiquid({
        ctx,
        W,
        H: h,
        k,
        x,
        edge,
        t: still ? 4 : clock / 1000 + 4,
        push,
        deep,
        base: mix(base, deep, done * 0.28),
        bright: mix(bright, base, done * 0.55),
      });
      // The finish: a soft light crosses the fill once.
      if (doneAt >= 0 && !still && clock - doneAt < SWEEP_MS) {
        const p = (clock - doneAt) / SWEEP_MS;
        const wide = W * 0.22;
        const at = -wide + (W + wide * 2) * easeInOut(p);
        const light = ctx.createLinearGradient(at - wide, 0, at + wide, 0);
        light.addColorStop(0, "rgba(255,255,255,0)");
        light.addColorStop(0.5, "rgba(255,255,255,.3)");
        light.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, W, h);
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(quiet, 0, 0, W, h);
      ctx.globalCompositeOperation = "source-over";
    };

    const step = (dt: number) => {
      const L = live.current;
      clock += dt;
      if (frames++ % 20 === 0) readColors();
      if (L.looping !== wasLooping) {
        wasLooping = L.looping;
        phase = "run";
        phaseAt = clock;
        shown = L.looping ? 0 : L.target / 100;
        doneAt = -1;
        canvas.classList.remove("lql-gone");
      }
      const before = shown;
      if (L.looping) {
        const spent = clock - phaseAt;
        if (phase === "run") {
          shown = runAt(clamp01(spent / L.run)) / 100;
          if (spent >= L.run) {
            phase = "rest";
            phaseAt = clock;
          }
        } else if (phase === "rest" && spent >= REST_MS) {
          phase = "out";
          phaseAt = clock;
          canvas.classList.add("lql-gone");
        } else if (phase === "out" && spent >= OUT_MS + 40) {
          phase = "run";
          phaseAt = clock;
          shown = 0;
          canvas.classList.remove("lql-gone");
        }
      } else {
        const goal = L.target / 100;
        if (goal <= shown || still) {
          shown = goal; // a lower value jumps there; the fill never runs backwards
        } else {
          const ease = (goal - shown) * (1 - Math.exp(-dt / SETTLE_MS));
          shown = Math.min(goal, shown + clamp(ease, (MIN_SPEED * dt) / 1000, (MAX_SPEED * dt) / 1000));
        }
      }
      if (dt > 0) {
        const speed = clamp01(((shown - before) / dt) * 1000 * 4);
        push += (speed - push) * (1 - Math.exp(-dt / 260));
      }
      if (shown >= 0.9995) {
        shown = 1;
        if (doneAt < 0) {
          doneAt = clock;
          L.onComplete?.();
        }
      } else {
        doneAt = -1;
      }
      const text = `${Math.floor(shown * 100 + 0.001)}%`;
      if (valueRef.current && text !== written) valueRef.current.textContent = written = text;
      draw();
    };

    /* Run only while it is on screen and the tab is visible. */
    let raf = 0;
    let timer = 0;
    let last = 0;
    let onScreen = false;
    const stop = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      raf = timer = 0;
    };
    const next = () => {
      // Reduced motion: nothing moves between steps, so four a second is plenty.
      if (still) timer = window.setTimeout(() => tick(performance.now()), 250);
      else raf = requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      const dt = clamp(now - last, 0, still ? 300 : 64);
      last = now;
      step(dt);
      next();
    };
    const wake = () => {
      stop();
      if (!onScreen || document.hidden) return;
      last = performance.now();
      next();
    };
    // New props while it runs are picked up by the next frame; with reduced motion, right away.
    wakeRef.current = () => {
      if (still && onScreen && !document.hidden) step(0);
    };

    const refresh = () => {
      resize();
      readColors();
      draw();
    };
    refresh();
    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      wake();
    });
    io.observe(bar);
    const ro = new ResizeObserver(refresh);
    ro.observe(bar);
    // The number grows from 0% to 100%, and the quiet place behind it follows.
    if (valueRef.current) ro.observe(valueRef.current);
    const onTheme = () => {
      readColors();
      draw();
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const onMotion = () => {
      still = motion.matches;
      wake();
    };
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", wake);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      wakeRef.current = () => {};
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [showValue]);

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={looping ? undefined : Math.round(target)}
      aria-label={label || "Loading"}
      {...rest}
      className={`lql-root${className ? ` ${className}` : ""}`}
      style={style}
    >
      <style>{STYLE}</style>
      {label ? (
        <div className="lql-label" aria-hidden="true">
          {label}
        </div>
      ) : null}
      <div ref={barRef} className="lql-bar" style={{ "--lql-h": `${H}px` } as CSSProperties}>
        <canvas ref={canvasRef} className="lql-canvas" aria-hidden="true" />
        <span ref={probeRef} className="lql-probe" aria-hidden="true" />
        {showValue && (
          <span ref={valueRef} className="lql-value" aria-hidden="true">
            {firstValue}
          </span>
        )}
      </div>
    </div>
  );
}

export default LiquidLoader;
