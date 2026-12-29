"use client";

/**
 * Slats loader, from Impeccable.
 *
 * A progress bar cut into slanted slats. They light up one by one from the
 * left, from deep orange to pale yellow at the front, and the slat being
 * worked on glows dimly until its share is done. While the bar waits, that
 * slat breathes and a soft glint runs through the lit ones.
 *
 * At 100 a wave of light crosses the bar and turns every slat green behind it.
 *
 * No packages: plain CSS for the text and the glow, and one canvas for the
 * slats. The canvas only draws while the bar is on screen and the tab is
 * visible.
 */

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";

export type SlatsLoaderProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> & {
  /** Progress from 0 to 100. Leave it out and the bar loops on its own. */
  value?: number;
  /** What is loading, above the bar at the left. Pass "" to hide it. Default: "Loading". */
  label?: string;
  /** Shows the percentage above the bar, at the right. Default: true. */
  showValue?: boolean;
  /** The color of the lit slats. Any CSS color, including var(--…). */
  color?: string;
  /** The color they turn at 100. Any CSS color, including var(--…). */
  doneColor?: string;
  /** How tall the bar is, in px, 20 to 96. Default: 44. */
  height?: number;
  /** Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000. Default: 8000. */
  duration?: number;
  /** Runs each time the bar reaches 100. */
  onComplete?: () => void;
};

/* ---------- the design: keep as written ---------- */

type RGB = [number, number, number];
type Ramp = [RGB, RGB, RGB]; // the start of the bar, the middle, and the front

const FILL = { dark: ["#f97316", "#f7a91f", "#fbe387"], light: ["#ea580c", "#f58407", "#fbb324"] };
const DONE = { dark: ["#3c955c", "#50cc7f", "#6dffb0"], light: ["#15803d", "#1fa354", "#36cb79"] };
const PITCH = 15; // from one slat to the next, in px at the default height
const SLAT = 0.7; // how much of that is slat; the rest is the gap
const SLANT = 0.4; // how far the top leans right, as a share of the height
const LIGHT_MS = 75; // how softly a slat lights up
const HEAT_MS = 420; // how long a slat that just finished stays brighter
const GLINT_MS = 3000; // while waiting: a soft glint runs through the lit slats this often
const SETTLE_MS = 300; // how softly the fill catches up with a new value
const MAX_SPEED = 0.5; // the fill never moves faster than this share of the bar a second
const MIN_SPEED = 0.06; // and never crawls slower than this, so it lands instead of creeping
const WAVE_MS = 1300; // at 100 a wave of light crosses the bar and turns it green
const RUN: [number, number][] = [
  [0, 0],
  [0.04, 0],
  [0.22, 30],
  [0.42, 33],
  [0.62, 64],
  [0.74, 67],
  [0.93, 97],
  [1, 100],
]; // looping only: [share of duration, value]; calm pushes with waits between them
const REST_MS = 3000; // looping only: the full bar rests this long, wave included
const OUT_MS = 240; // looping only: then the light leaves quickly, and the next fill starts

/* ---------- small helpers ---------- */

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
/** How much of the way there after dt, for a glide that takes about ms. */
const glide = (dt: number, ms: number) => 1 - Math.exp(-dt / ms);
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgba = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const BLACK: RGB = [6, 7, 12];
const WHITE: RGB = [255, 255, 255];
/** How light a color looks, 0 to 1. */
const lightness = (c: RGB) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
const ramp = (r: Ramp, t: number) => (t < 0.5 ? mix(r[0], r[1], t * 2) : mix(r[1], r[2], t * 2 - 1));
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

const STYLE = `
:where(.sll-root){display:block;width:100%;min-width:0;color:inherit;font:inherit}
.sll-row{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:10px;font-size:13px;line-height:1.5;font-weight:500}
.sll-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sll-value{flex:none;margin-left:auto;font-variant-numeric:tabular-nums}
.sll-box{position:relative;isolation:isolate;height:var(--sll-h)}
.sll-glow{position:absolute;z-index:-1;top:12%;bottom:-6%;left:0;width:0;border-radius:10px;pointer-events:none;filter:blur(16px);opacity:0;transition:opacity .64s ease,background-color .9s ease}
.sll-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:min(10px,calc(var(--sll-h) * .25));clip-path:inset(0 round min(10px,calc(var(--sll-h) * .25)))}
.sll-probe{position:absolute;width:0;height:0;overflow:hidden;visibility:hidden}
@media (prefers-reduced-motion: reduce){.sll-glow{transition:none}}
`;

/* ---------- the loader ---------- */

export function SlatsLoader({
  value,
  label = "Loading",
  showValue = true,
  color,
  doneColor,
  height,
  duration,
  onComplete,
  className,
  style,
  ...rest
}: SlatsLoaderProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);

  const H = Math.round(num(height, 44, 20, 96));
  const looping = typeof value !== "number" || !Number.isFinite(value);
  const target = looping ? 0 : clamp(value as number, 0, 100);
  // The canvas loop writes the number from here on, so React only sets the first one.
  const [firstValue] = useState(`${Math.floor(target)}%`);

  // Everything the frame loop reads, kept fresh without restarting it.
  const props = { target, looping, color, doneColor, onComplete, run: num(duration, 8000, 3000, 30000) };
  const live = useRef(props);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => {
    live.current = props;
    wakeRef.current();
  });

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const glow = glowRef.current;
    const probe = probeRef.current;
    const ctx = canvas?.getContext("2d");
    const small = document.createElement("canvas");
    small.width = small.height = 1;
    const smallCtx = small.getContext("2d", { willReadFrequently: true });
    if (!box || !canvas || !glow || !probe || !ctx || !smallCtx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches;

    /* Colors: read through the page, so var(--…) and any color format work. */
    const read = (css: string): RGB => {
      probe.style.color = "";
      probe.style.color = css;
      smallCtx.clearRect(0, 0, 1, 1);
      smallCtx.fillStyle = "#000";
      smallCtx.fillStyle = getComputedStyle(probe).color;
      smallCtx.fillRect(0, 0, 1, 1);
      const d = smallCtx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    let colorKey = "";
    let ink: RGB = BLACK;
    let darkText = true;
    let fill: Ramp = [BLACK, BLACK, BLACK];
    let green: Ramp = [BLACK, BLACK, BLACK];
    /** One color becomes three: a deeper start, the color itself, and a pale front. */
    const rampOf = (custom: string | undefined, own: { dark: string[]; light: string[] }): Ramp => {
      // A color the browser can't read falls back to the loader's own.
      if (!custom || !isColor(custom)) return (darkText ? own.light : own.dark).map(read) as Ramp;
      let c = read(custom);
      // Very pale or very dark colors move toward the middle, so lit slats always stand out from unlit ones.
      const l = lightness(c);
      const most = darkText ? 0.62 : 0.85;
      const least = darkText ? 0.12 : 0.4;
      if (l > most) c = mix(c, BLACK, 1 - most / l);
      else if (l < least) c = mix(c, WHITE, (least - l) / (1 - l));
      return [mix(c, BLACK, darkText ? 0.12 : 0.2), c, mix(c, WHITE, darkText ? 0.3 : 0.55)];
    };
    const readColors = () => {
      const { color, doneColor } = live.current;
      const computed = (css?: string) => {
        probe.style.color = "";
        if (css) probe.style.color = css;
        return getComputedStyle(probe).color;
      };
      const key = `${computed()}|${computed(color)}|${computed(doneColor)}|${color}|${doneColor}`;
      if (key === colorKey) return;
      colorKey = key;
      ink = read("");
      darkText = lightness(ink) < 0.5;
      fill = rampOf(color, FILL);
      green = rampOf(doneColor, DONE);
    };

    /* Size: layout px, so a scaled or zoomed parent never stretches it. */
    let W = 1;
    let h = 1;
    let dpr = 1;
    let count = 1; // how many slats
    let pitch = PITCH;
    let lean = 0;
    let lit = new Float32Array(1); // how lit each slat is, 0 to 1
    let heat = new Float32Array(1); // how freshly it finished, 1 to 0
    const resize = () => {
      W = Math.max(1, box.clientWidth);
      h = Math.max(1, box.clientHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(h * dpr);
      lean = h * SLANT;
      // The slats stretch a touch, so a whole number of them always fills the bar edge to edge.
      const want = PITCH * (h / 44);
      const gap = 1 - SLAT;
      const fits = Math.max(4, Math.round((W + lean) / want + gap));
      pitch = (W + lean) / (fits - gap);
      if (fits !== count) {
        count = fits;
        lit = new Float32Array(count);
        heat = new Float32Array(count);
        lit.forEach((_, i) => (lit[i] = clamp01(shown * count - i)));
      }
    };

    /* State. The clock only runs while the bar is drawn, so a pause never skips anything. */
    let clock = 0;
    let shown = live.current.looping ? 0 : live.current.target / 100;
    let calm = 0; // 1 while the fill waits, 0 while it moves
    let wasLooping = live.current.looping;
    let phase: "run" | "rest" | "out" = "run";
    let phaseAt = 0;
    let doneAt = -1;
    let frames = 0;
    let written = "";

    /** One slat, from its left end at the bottom. */
    const slat = (left: number, wide: number) => {
      ctx.beginPath();
      ctx.moveTo(left, h);
      ctx.lineTo(left + lean, 0);
      ctx.lineTo(left + lean + wide, 0);
      ctx.lineTo(left + wide, h);
      ctx.closePath();
      ctx.fill();
    };

    const draw = () => {
      const front = shown * count; // in slats
      const fade = phase === "out" ? 1 - clamp01((clock - phaseAt) / OUT_MS) : 1;
      const wide = pitch * SLAT;
      // The wave: where it is, in slats, from just before the first one to well past the last.
      const wave = doneAt < 0 ? -99 : still ? 999 : -4 + (count + 10) * easeInOut(clamp01((clock - doneAt) / WAVE_MS));
      const reach = Math.max(2, count * 0.1);
      // The glint: crosses the lit slats in the first part of each round.
      const round = (clock % GLINT_MS) / GLINT_MS;
      const glint = -3 + (front + 6) * smooth(clamp01(round / 0.55));
      const track = darkText ? 0.1 : 0.17;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, h);
      for (let i = 0; i < count; i++) {
        const left = i * pitch - lean;
        const on = lit[i] * fade;
        ctx.fillStyle = rgba(ink, track * (1 - on));
        slat(left, wide);
        if (on < 0.004) continue;
        // The front is always the palest; the start gets its deep color once there is room for the whole ramp.
        let tone = ramp(fill, clamp01(1 - (front - 1 - i) / Math.max(front - 1, 3.5)));
        const turned = smooth(clamp01((wave - i) / reach));
        if (turned > 0) tone = mix(tone, ramp(green, i / (count - 1)), turned);
        const shine =
          heat[i] * 0.4 +
          (doneAt < 0 && !still ? Math.exp(-(((i - glint) / 1.6) ** 2)) * 0.34 * calm : 0) +
          Math.exp(-(((i - wave) / (reach * 0.8)) ** 2)) * 0.55;
        tone = mix(tone, WHITE, clamp01(shine));
        // A faint wash of the same color in the gap, so the lit part reads as one glowing piece.
        ctx.fillStyle = rgba(tone, on * 0.14);
        slat(left + wide, pitch - wide);
        ctx.fillStyle = rgba(tone, on);
        slat(left, wide);
      }

      const isDone = doneAt >= 0;
      glow.style.width = `${(shown * 100).toFixed(2)}%`;
      glow.style.backgroundColor = rgba(isDone ? green[1] : fill[1]);
      glow.style.opacity = shown > 0 && phase !== "out" ? (darkText ? "0.16" : "0.2") : "0";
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
        } else if (phase === "out" && spent >= OUT_MS + 200) {
          phase = "run";
          phaseAt = clock;
          shown = 0;
          lit.fill(0);
          heat.fill(0);
        }
      } else {
        const goal = L.target / 100;
        if (goal <= shown || still) {
          shown = goal; // a lower value jumps there; the fill never runs backwards
        } else {
          const ease = (goal - shown) * glide(dt, SETTLE_MS);
          shown = Math.min(goal, shown + clamp(ease, (MIN_SPEED * dt) / 1000, (MAX_SPEED * dt) / 1000));
        }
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

      // Each slat follows its own share of the progress.
      const speed = dt > 0 ? Math.abs((shown - before) / dt) * 1000 : 0;
      if (dt > 0) calm += (clamp01(1 - speed * 14) - calm) * glide(dt, 300);
      const front = shown * count;
      const breath = 0.2 + 0.14 * Math.sin((clock / 2200) * TAU);
      for (let i = 0; i < count; i++) {
        let goal = clamp01(front - i);
        // The slat being worked on is never quite dark and never quite full, and breathes.
        if (!still && goal < 1 && front >= i && phase === "run") goal = breath + goal * 0.5;
        if (still || dt === 0) {
          lit[i] = goal;
          heat[i] = 0;
          continue;
        }
        if (goal === 1 && lit[i] < 0.75 && heat[i] < 0.05) heat[i] = 1;
        lit[i] += (goal - lit[i]) * glide(dt, LIGHT_MS);
        heat[i] *= 1 - glide(dt, HEAT_MS);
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
    io.observe(box);
    const ro = new ResizeObserver(refresh);
    ro.observe(box);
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
      className={`sll-root${className ? ` ${className}` : ""}`}
      style={style}
    >
      <style>{STYLE}</style>
      {label || showValue ? (
        <div className="sll-row" aria-hidden="true">
          {label ? <span className="sll-label">{label}</span> : null}
          {showValue ? (
            <span ref={valueRef} className="sll-value">
              {firstValue}
            </span>
          ) : null}
        </div>
      ) : null}
      <div ref={boxRef} className="sll-box" style={{ "--sll-h": `${H}px` } as CSSProperties}>
        <div ref={glowRef} className="sll-glow" aria-hidden="true" />
        <canvas ref={canvasRef} className="sll-canvas" aria-hidden="true" />
        <span ref={probeRef} className="sll-probe" aria-hidden="true" />
      </div>
    </div>
  );
}

export default SlatsLoader;
