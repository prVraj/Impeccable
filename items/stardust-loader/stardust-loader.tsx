"use client";

/**
 * Stardust loader, from Impeccable.
 *
 * A progress bar that changes color as it fills. It starts a cool sky blue,
 * turns a deeper blue as it passes the middle, picks up a slow light sheen
 * and the first few faint stars near the end, and leans into violet. When it
 * reaches 100, the handle melts into the end of the bar, the whole bar
 * deepens to a night violet and fills with tiny stars that pop in from the
 * end and keep twinkling while it rests.
 *
 * No packages: plain CSS for the track, the handle and the text, and one
 * canvas for the fill, its sheen and the stars. The canvas only draws while
 * the bar is on screen and the tab is visible.
 */

import { useEffect, useRef, type CSSProperties, type HTMLAttributes } from "react";

export type StardustLoaderProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Progress from 0 to 100. Leave it out and the bar loops on its own. */
  value?: number;
  /** The stage names above the bar, from first to last. The last one shows only at 100. Pass null to hide them. */
  stages?: string[] | null;
  /** Shows the percentage at the right, above the bar. Default: true. */
  showValue?: boolean;
  /** The color journey, from the start to the finish, 3 to 6 colors. Any CSS color, including var(--…). */
  colors?: string[];
  /** How tall the bar is, in px, 12 to 40. The handle is 8px taller. Default: 22. */
  height?: number;
  /** Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000. Default: 7000. */
  duration?: number;
  /** Runs each time the bar reaches 100. */
  onComplete?: () => void;
};

/* ---------- the design: keep as written ---------- */

const DEFAULT_COLORS = ["#2ec4f5", "#2a86ff", "#7650ff", "#481de8"]; // sky, blue, violet, night violet
const DEFAULT_STAGES = ["Starting", "Warming up", "Building", "Picking up", "Almost there", "Done"];
const SETTLE_MS = 260; // how softly the fill catches up with a new value
const MAX_SPEED = 0.55; // the fill never moves faster than this share of the bar a second
const MIN_SPEED = 0.08; // and never crawls slower than this, so it lands instead of creeping
const SHEEN_FROM = 0.55; // a slow diagonal sheen fades in from here...
const SHEEN_FULL = 0.85; // ...and is fully there by here
const SHEEN = 0.09; // how bright the sheen is at its strongest
const EARLY_FROM = 0.72; // the first faint stars appear from here
const EARLY_STARS = 7; // how many faint stars there are just before 100
const STARS_PER_100PX = 11; // how many stars fill the bar at 100
const KNOB_OUT_MS = 240; // the handle melts into the end of the bar
const DEEPEN_MS = 760; // the bar deepens to its night color
const POP_MS = 560; // each star pops in
const SWEEP_MS = 520; // the stars arrive from the end of the bar back to its start
const GLINT_MS = 700; // a soft light runs back along the bar as it finishes
const DRIFT = 0.018; // the stars drift back along the bar, in bars a second
const RUN: [number, number][] = [
  [0, 0],
  [0.06, 0],
  [0.19, 21],
  [0.28, 23],
  [0.41, 44],
  [0.49, 46],
  [0.62, 66],
  [0.7, 68],
  [0.83, 87],
  [0.9, 89],
  [1, 100],
]; // looping only: [share of duration, value]; fills in calm pushes with short rests
const REST_MS = 3200; // looping only: the finished, starry bar rests this long
const OUT_MS = 220; // looping only: then it fades out quickly...
const IN_MS = 620; // ...and the empty bar fades back in slowly

/* ---------- small helpers ---------- */

type RGB = [number, number, number];
type Star = { x: number; y: number; r: number; phase: number; speed: number; delay: number; spark: boolean; early: boolean };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t;
const easeOutBack = (t: number) => {
  const c = 1.6;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgb = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** A color along the journey, t from 0 to 1. */
const along = (list: RGB[], t: number): RGB => {
  if (list.length === 1) return list[0];
  const f = clamp01(t) * (list.length - 1);
  const i = Math.min(list.length - 2, Math.floor(f));
  return mix(list[i], list[i + 1], f - i);
};
/** Where the loop sits at a share of its run. */
const runAt = (t: number) => {
  for (let i = 1; i < RUN.length; i++) {
    const [t1, v1] = RUN[i];
    const [t0, v0] = RUN[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * easeInOut(t1 === t0 ? 1 : (t - t0) / (t1 - t0));
  }
  return 100;
};
/** A fixed scatter of stars, so every finish looks the same. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Turns any CSS color (hex, rgb, oklch, var(--…)) into numbers, through the page. */
function readColors(probe: HTMLElement, list: string[], cache: Map<string, RGB>, pixel: CanvasRenderingContext2D) {
  const before = probe.style.color;
  const out = list.map((c) => {
    probe.style.color = "";
    probe.style.color = c;
    const css = getComputedStyle(probe).color;
    const hit = cache.get(css);
    if (hit) return hit;
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = "#000";
    pixel.fillStyle = css;
    pixel.fillRect(0, 0, 1, 1);
    const d = pixel.getImageData(0, 0, 1, 1).data;
    const out: RGB = [d[0], d[1], d[2]];
    cache.set(css, out);
    return out;
  });
  // The probe is the loader itself, so give it back its own text color.
  probe.style.color = before;
  return out;
}

const CSS = `
:where(.sd-root){display:block;width:100%;color:inherit;font:inherit}
.sd-root{--sd-h:22px;--sd-k:30px}
.sd-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px;min-height:1.4em;font-size:.875rem;line-height:1.4;letter-spacing:.01em}
.sd-stage{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-stage.sd-in{animation:sd-in .42s cubic-bezier(.22,1,.36,1) both}
.sd-stage.sd-done{background:linear-gradient(90deg,color-mix(in oklab,var(--sd-a) 62%,currentColor),color-mix(in oklab,var(--sd-b) 72%,currentColor),color-mix(in oklab,var(--sd-a) 62%,currentColor));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:sd-in .42s cubic-bezier(.22,1,.36,1) both,sd-shine 3.2s linear infinite}
.sd-value{font-variant-numeric:tabular-nums;color:color-mix(in oklab,currentColor 68%,transparent);flex:none}
.sd-wrap{position:relative;height:var(--sd-k);display:flex;align-items:center}
.sd-track{position:relative;width:100%;height:var(--sd-h);border-radius:999px;background:color-mix(in oklab,currentColor 9%,transparent);box-shadow:inset 0 0 0 1px color-mix(in oklab,currentColor 7%,transparent)}
.sd-canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:999px;display:block}
.sd-knob{position:absolute;top:50%;left:0;width:var(--sd-k);height:var(--sd-k);margin:calc(var(--sd-k)/-2) 0 0 calc(var(--sd-k)/-2);border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.18),0 4px 12px rgba(0,0,0,.12);will-change:transform,opacity;pointer-events:none}
.sd-fade{transition:opacity .62s cubic-bezier(.22,1,.36,1)}
.sd-fade.sd-gone{opacity:0;transition-duration:.22s;transition-timing-function:cubic-bezier(.4,0,1,1)}
@keyframes sd-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
@keyframes sd-shine{to{background-position:-200% 0}}
@media (prefers-reduced-motion: reduce){.sd-stage.sd-in,.sd-stage.sd-done{animation:none}.sd-fade{transition:none}}
`;

/* ---------- the loader ---------- */

export function StardustLoader({
  value,
  stages = DEFAULT_STAGES,
  showValue = true,
  colors = DEFAULT_COLORS,
  height,
  duration,
  onComplete,
  className,
  style,
  ...rest
}: StardustLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);

  const H = Math.round(num(height, 22, 12, 40));
  const looping = typeof value !== "number" || !Number.isFinite(value);
  const target = looping ? 0 : clamp(value as number, 0, 100);
  const list = (Array.isArray(colors) && colors.length >= 2 ? colors : DEFAULT_COLORS).slice(0, 6);
  const names = Array.isArray(stages) && stages.length > 0 ? stages : null;

  // Everything the frame loop reads, kept fresh without restarting it.
  const live = useRef({ target, looping, list, names, showValue, onComplete, run: num(duration, 7000, 3000, 30000) });
  live.current = { target, looping, list, names, showValue, onComplete, run: num(duration, 7000, 3000, 30000) };
  const listKey = list.join("|");

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const knob = knobRef.current;
    const fade = fadeRef.current;
    if (!root || !track || !canvas || !knob || !fade) return;
    const ctx = canvas.getContext("2d");
    const pixelCanvas = document.createElement("canvas");
    pixelCanvas.width = pixelCanvas.height = 1;
    const pixel = pixelCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || !pixel) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches;
    const cache = new Map<string, RGB>();
    let palette: RGB[] = readColors(root, live.current.list, cache, pixel);
    let frames = 0;

    let W = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let early: Star[] = [];
    const resize = () => {
      // Layout size, not screen size, so a scaled or zoomed parent never stretches the stars.
      W = Math.max(H * 2, track.clientWidth);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const rand = seeded(7 + Math.round(W));
      const count = Math.max(10, Math.round((W / 100) * STARS_PER_100PX));
      stars = Array.from({ length: count }, () => {
        const x = rand();
        return {
          x,
          y: 0.18 + rand() * 0.64,
          r: 0.55 + rand() * rand() * 1.6,
          phase: rand() * Math.PI * 2,
          speed: 1.4 + rand() * 2.8,
          delay: (1 - x) * SWEEP_MS + rand() * 140,
          spark: rand() < 0.16,
          early: false,
        };
      });
      early = Array.from({ length: EARLY_STARS }, (_, i) => ({
        x: (i + 0.3 + rand() * 0.4) / EARLY_STARS,
        y: 0.22 + rand() * 0.56,
        r: 0.6 + rand() * 0.5,
        phase: rand() * Math.PI * 2,
        speed: 1.2 + rand() * 1.6,
        delay: 0,
        spark: false,
        early: true,
      }));
    };
    resize();

    // State of the bar.
    let shown = live.current.looping ? 0 : live.current.target / 100; // where the fill is, 0 to 1
    let doneAt = -1; // when it reached 100, or -1
    let loopStart = performance.now();
    let phase: "run" | "rest" | "out" = "run";
    let phaseAt = loopStart;
    let last = performance.now();
    let stageIndex = -1;
    let shownValue = -1;
    let fired = false;

    const setStage = (i: number, done: boolean) => {
      const el = stageRef.current;
      const names = live.current.names;
      if (!el || !names) return;
      if (i === stageIndex) return;
      stageIndex = i;
      el.textContent = names[i] ?? "";
      el.classList.remove("sd-in", "sd-done");
      void el.offsetWidth; // restart the fade in
      el.classList.add(done ? "sd-done" : "sd-in");
    };

    const draw = (now: number) => {
      const p = shown;
      const done = doneAt >= 0 ? now - doneAt : -1;
      const d = done < 0 ? 0 : still ? 1 : easeOut(clamp01(done / DEEPEN_MS));
      const t = now / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const knobX = H / 2 + (W - H) * p;
      const end = d > 0 ? W : knobX + H / 2;
      const r = H / 2;

      // The color journey: the head of the fill leads, the tail follows behind.
      const n = palette.length;
      const journey = palette.slice(0, Math.max(2, n - 1));
      const shift = smooth(0.2, 1, p); // the color holds its first shade early on, then moves faster near the end
      const head0 = along(journey, shift);
      const tail0 = along(journey, shift * 0.55);
      const night = palette[n - 1];
      const nightHead = mix(palette[n - 2], [255, 255, 255], 0.22);
      const head = mix(head0, nightHead, d);
      const tail = mix(tail0, night, d);

      // Fill.
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, end, H, r);
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0, end, 0);
      g.addColorStop(0, rgb(tail));
      g.addColorStop(1, rgb(head));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, end, H);
      // A soft top light, so it reads as a lit tube, not a flat strip.
      const top = ctx.createLinearGradient(0, 0, 0, H);
      top.addColorStop(0, "rgba(255,255,255,0.16)");
      top.addColorStop(0.5, "rgba(255,255,255,0)");
      top.addColorStop(1, "rgba(0,0,0,0.08)");
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, end, H);

      // The sheen: slow diagonal light bands, growing with progress and gone once it finishes.
      const sheen = SHEEN * smooth(SHEEN_FROM, SHEEN_FULL, p) * (1 - d);
      if (sheen > 0.002) {
        const gap = H * 1.15;
        const off = still ? 0 : ((t * 22) % gap) - gap;
        ctx.fillStyle = `rgba(255,255,255,${sheen})`;
        for (let x = off; x < end + H; x += gap) {
          ctx.beginPath();
          ctx.moveTo(x, H);
          ctx.lineTo(x + H * 0.55, 0);
          ctx.lineTo(x + H * 0.55 + gap * 0.42, 0);
          ctx.lineTo(x + gap * 0.42, H);
          ctx.fill();
        }
      }

      // The first faint stars, a few at a time just before 100.
      const earlyShow = smooth(EARLY_FROM, 0.98, p) * (1 - d);
      if (earlyShow > 0.01) {
        for (let i = 0; i < early.length; i++) {
          const s = early[i];
          const appear = clamp01(earlyShow * early.length - i);
          if (appear <= 0) continue;
          const sx = s.x * (end - H) + H * 0.3;
          if (sx > knobX - H * 0.6) continue;
          const tw = still ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
          dot(sx, s.y * H, s.r, 0.9 * appear * tw);
        }
      }

      // The finish: a soft light runs back along the bar, then the stars pop in and keep twinkling.
      if (done >= 0) {
        if (!still && done < GLINT_MS) {
          const k = done / GLINT_MS;
          const gx = W * (1 - easeOut(k));
          const glint = ctx.createRadialGradient(gx, H / 2, 0, gx, H / 2, H * 2.2);
          glint.addColorStop(0, `rgba(255,255,255,${0.32 * (1 - k)})`);
          glint.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = glint;
          ctx.fillRect(0, 0, W, H);
        }
        for (const s of stars) {
          const local = still ? POP_MS : done - s.delay;
          if (local <= 0) continue;
          const pop = still ? 1 : local < POP_MS ? easeOutBack(local / POP_MS) : 1;
          const tw = still ? 0.85 : 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
          let x = s.x;
          if (!still) x = (((s.x - (done / 1000) * DRIFT * (0.6 + s.r * 0.4)) % 1) + 1) % 1;
          const sx = H * 0.35 + x * (W - H * 0.7);
          const sy = s.y * H + (still ? 0 : Math.sin(t * 0.7 + s.phase) * H * 0.04);
          const fadeIn = clamp01(local / (POP_MS * 0.4));
          if (s.spark) spark(sx, sy, (s.r + 1.3) * pop, (0.55 + 0.45 * tw) * fadeIn);
          else dot(sx, sy, s.r * pop, (0.35 + 0.65 * tw) * fadeIn);
        }
      }
      ctx.restore();

      // The handle rides the head, then melts into the end of the bar.
      const kOut = done < 0 ? 0 : still ? 1 : easeIn(clamp01(done / KNOB_OUT_MS));
      knob.style.transform = `translateX(${knobX}px) scale(${1 - kOut * 0.6})`;
      knob.style.opacity = String(1 - kOut);
    };

    function dot(x: number, y: number, r: number, a: number) {
      if (a <= 0.01 || r <= 0) return;
      ctx!.fillStyle = `rgba(255,255,255,${a * 0.22})`;
      ctx!.beginPath();
      ctx!.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = `rgba(255,255,255,${a})`;
      ctx!.beginPath();
      ctx!.arc(x, y, r, 0, Math.PI * 2);
      ctx!.fill();
    }
    function spark(x: number, y: number, r: number, a: number) {
      if (a <= 0.01 || r <= 0) return;
      dot(x, y, r * 0.42, a);
      ctx!.fillStyle = `rgba(255,255,255,${a * 0.9})`;
      ctx!.beginPath();
      const w = r * 0.22;
      ctx!.moveTo(x, y - r);
      ctx!.quadraticCurveTo(x + w, y - w, x + r, y);
      ctx!.quadraticCurveTo(x + w, y + w, x, y + r);
      ctx!.quadraticCurveTo(x - w, y + w, x - r, y);
      ctx!.quadraticCurveTo(x - w, y - w, x, y - r);
      ctx!.fill();
    }

    const writeText = (p: number, done: boolean) => {
      const L = live.current;
      const pct = done ? 100 : Math.min(99, Math.floor(p * 100));
      if (valueRef.current && pct !== shownValue) {
        shownValue = pct;
        valueRef.current.textContent = `${pct}%`;
      }
      if (L.names) {
        const k = L.names.length;
        const i = k === 1 ? 0 : done ? k - 1 : Math.min(k - 2, Math.floor(p * (k - 1)));
        setStage(i, done && k > 1);
      }
      if (!L.looping) root.setAttribute("aria-valuenow", String(Math.round(L.target)));
    };

    const step = (now: number) => {
      const L = live.current;
      const dt = Math.min(64, now - last);
      last = now;
      if (++frames % 30 === 0) {
        palette = readColors(root, L.list, cache, pixel);
      }

      if (L.looping) {
        const run = L.run;
        if (phase === "run") {
          const k = (now - loopStart) / run;
          shown = runAt(clamp01(k)) / 100;
          if (k >= 1) {
            shown = 1;
            phase = "rest";
            phaseAt = now;
          }
        } else if (phase === "rest" && now - phaseAt > REST_MS) {
          phase = "out";
          phaseAt = now;
          fade.classList.add("sd-gone");
        } else if (phase === "out" && now - phaseAt > OUT_MS + 40) {
          phase = "run";
          loopStart = now;
          shown = 0;
          doneAt = -1;
          fired = false;
          fade.classList.remove("sd-gone");
        }
      } else {
        const goal = L.target / 100;
        if (goal < shown - 0.0005) {
          shown = goal; // a lower value jumps there; the bar never drains backwards
        } else if (still) {
          shown = goal;
        } else {
          const ease = 1 - Math.exp(-dt / SETTLE_MS);
          const move = clamp((goal - shown) * ease, (MIN_SPEED * dt) / 1000, (MAX_SPEED * dt) / 1000);
          shown = Math.min(goal, shown + move);
        }
        if (shown < 0.9995 && doneAt >= 0) {
          doneAt = -1;
          fired = false;
        }
      }

      if (shown >= 0.9995 && doneAt < 0) {
        doneAt = now;
        if (!fired) {
          fired = true;
          L.onComplete?.();
        }
      }
      writeText(shown, doneAt >= 0);
      draw(now);
    };

    // Run only while it is on screen and the tab is visible.
    let raf = 0;
    let onScreen = true;
    const loop = (now: number) => {
      step(now);
      raf = onScreen && !document.hidden && !still ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (raf || !onScreen || document.hidden) return;
      last = performance.now();
      if (still) step(last);
      else raf = requestAnimationFrame(loop);
    };
    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const pausedAt = { t: 0 };
    const onVis = () => {
      if (document.hidden) {
        pausedAt.t = performance.now();
        sleep();
      } else {
        // Carry the loop forward so it picks up where it left off.
        const gap = performance.now() - pausedAt.t;
        loopStart += gap;
        phaseAt += gap;
        if (doneAt >= 0) doneAt += gap;
        wake();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) wake();
      else sleep();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => {
      resize();
      if (!raf) step(performance.now());
    });
    ro.observe(track);
    const onMotion = () => {
      still = motion.matches;
      sleep();
      wake();
    };
    motion.addEventListener("change", onMotion);
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onTheme = () => {
      palette = readColors(root, live.current.list, cache, pixel);
      if (!raf) step(performance.now());
    };
    scheme.addEventListener("change", onTheme);
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    // Reduced motion draws only when something changes.
    const poke = window.setInterval(() => {
      if (still && onScreen && !document.hidden) step(performance.now());
    }, 250);
    wake();

    return () => {
      sleep();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.clearInterval(poke);
      motion.removeEventListener("change", onMotion);
      scheme.removeEventListener("change", onTheme);
      document.removeEventListener("visibilitychange", onVis);
    };
    // The loop reads props through `live`; it restarts only when the size, mode or colors change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [H, looping, listKey]);

  const n = list.length;
  const vars = {
    "--sd-h": `${H}px`,
    "--sd-k": `${H + 8}px`,
    "--sd-a": list[n - 1],
    "--sd-b": list[Math.max(0, n - 2)],
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={looping ? undefined : Math.round(target)}
      aria-label={rest["aria-label"] ?? (names ? undefined : "Loading")}
      className={`sd-root${className ? ` ${className}` : ""}`}
      style={{ ...vars, ...style }}
      {...rest}
    >
      <style>{CSS}</style>
      <div ref={fadeRef} className="sd-fade">
        {(names || showValue) && (
          <div className="sd-row" aria-hidden="true">
            <span ref={stageRef} className="sd-stage">
              {names ? names[0] : ""}
            </span>
            {showValue && (
              <span ref={valueRef} className="sd-value">
                0%
              </span>
            )}
          </div>
        )}
        <div className="sd-wrap">
          <div ref={trackRef} className="sd-track">
            <canvas ref={canvasRef} className="sd-canvas" aria-hidden="true" />
            <div ref={knobRef} className="sd-knob" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default StardustLoader;
