"use client";

/**
 * Star Trail button, from Impeccable.
 *
 * A quiet pill with a galaxy behind its label: faint stars that never stop
 * turning. Point at it and they light up, spreading out from your pointer, turn
 * round it and, the longer you stay, trail longer, like a long exposure of the
 * night sky. Press and the whole sky spins. The pill itself never changes color.
 *
 * No packages: one canvas behind the label, and one requestAnimationFrame loop
 * that only runs while the button is on screen.
 */

import { forwardRef, useEffect, useImperativeHandle, useRef, type ButtonHTMLAttributes, type CSSProperties } from "react";

export type StarTrailButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** The pill. Any CSS color, including var(--…). Default: the page background. */
  color?: string;
  /** The label. Default: the page's text color. */
  textColor?: string;
  /** The stars. A few lean to a second color by themselves. Default: the label's color. */
  starColor?: string;
};

/* ---------- tuning (the design: keep as written) ---------- */

const REST = 0.28; // how strong the stars are until you point at them
const ARRIVE_MS = 1100; // they fade in when the button first shows
const LIGHT_MS = 780; // the light spreads from the pointer
const DIM_MS = 280; // and fades when you leave
const SOFT = 34; // px, the soft edge of the light
const CALM = 0.8; // how much of a lit star is held back behind the label
const SPACE = 62; // one star for this many square px of sky
const DRIFT = 0.13; // radians a second, how fast the sky turns by itself
const TURN = 0.2; // and while you point at it
const REST_TRAIL = 0.34; // radians, the longest trail by itself
const TRAIL = 0.66; // and while you stay
const TRAIL_MS = 1500; // how slowly the trails grow
const SPIN = 3.1; // radians a second while pressed
const SPIN_TRAIL = 2.1; // radians, the longest trail while pressed
const SPIN_MS = 210; // how quickly it picks up speed
const CALM_MS = 560; // how gently it slows down again
const HOLD_MS = 420; // a quick click still spins this long
const LIGHT_FOLLOW_MS = 160; // how far the light trails behind the pointer
const FOLLOW_MS = 460; // and the still point, which glides over slowly
const HOME_MS = 700; // how softly it goes back to its own place
const HOME = [0.79, 0.36]; // that place, as a share of the width and height

/** Styles that can't be inline: the pill, the sky, press, focus, disabled and reduced motion. */
const CSS = `
.stb { --stb-f: var(--stb-fill, var(--background, var(--bg, rgb(255 255 255)))); position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 0; max-width: 100%; height: 44px; padding: 0 30px; border: 0; border-radius: 999px; background: var(--stb-f); color: var(--stb-text, var(--foreground, var(--fg, rgb(17 17 17)))); font: inherit; font-size: 15px; line-height: 24px; font-weight: 500; letter-spacing: .01em; cursor: pointer; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 14%, transparent), 0 1px 2px rgb(0 0 0 / .06); transition: scale .22s cubic-bezier(.23,1,.32,1); }
.stb-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 0 2px var(--stb-f), 0 0 5px var(--stb-f); }
.stb-sky { position: absolute; inset: 1px; z-index: -1; overflow: hidden; border-radius: inherit; pointer-events: none; color: var(--stb-star, currentColor); }
.stb-sky canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.stb:active:not(:disabled) { scale: .97; }
.stb:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.stb:disabled { opacity: .5; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  .stb { transition: none; }
  .stb:active:not(:disabled) { scale: 1; }
}`;

/* ---------- small helpers ---------- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (from: number, to: number, dt: number, ms: number) => to + (from - to) * Math.exp(-dt / ms);

/** Any CSS color as [r, g, b], worked out by painting it, so every color format works. */
let probe: CanvasRenderingContext2D | null = null;
function rgbOf(color: string): number[] {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return [128, 128, 128];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  return Array.from(probe.getImageData(0, 0, 1, 1).data).slice(0, 3);
}

/** Repeatable random numbers, so the same button always gets the same sky. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Star = { x: number; y: number; bright: number; tint: number; long: number };
/** A few stars lean to a second color: blue and amber when they are light, blue and violet when they are dark. */
const TINTS = { light: [[96, 120, 255], [255, 150, 70]], dark: [[60, 90, 255], [150, 60, 235]] };
const LEAN = 0.42; // how much
const LEVELS = [0.12, 0.24, 0.4, 0.58, 0.78, 1];

/* ---------- the button ---------- */

export const StarTrailButton = forwardRef<HTMLButtonElement, StarTrailButtonProps>(function StarTrailButton(
  { color, textColor, starColor, className, style, children, type = "button", ...rest },
  forwarded,
) {
  const button = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const skyRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(forwarded, () => button.current!, []);

  useEffect(() => {
    const btn = button.current, label = labelRef.current, sky = skyRef.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!btn || !label || !sky || !canvas || !ctx) return;

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, dpr = 1, reach = 0, words = 0;
    let stars: Star[] = [];
    let inks = ["", "", ""];

    /** Scatters the stars over a round patch of sky, wide enough that no corner is ever empty as it turns. */
    const size = () => {
      const nw = sky.offsetWidth, nh = sky.offsetHeight, nd = Math.min(2, window.devicePixelRatio || 1);
      words = label.offsetWidth;
      if (nw === w && nh === h && nd === dpr && stars.length) return;
      w = nw;
      h = nh;
      dpr = nd;
      if (power <= 0) home();
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      reach = Math.hypot(w, h) + 10;
      const roll = dice(9173);
      const n = Math.min(4000, Math.round((Math.PI * reach * reach) / SPACE));
      stars = Array.from({ length: n }, () => {
        const d = Math.sqrt(roll()) * reach, a = roll() * Math.PI * 2, k = roll();
        return { x: w / 2 + Math.cos(a) * d, y: h / 2 + Math.sin(a) * d, bright: 0.38 + 0.62 * k * k, tint: roll() < 0.7 ? 0 : roll() < 0.5 ? 1 : 2, long: 0.55 + roll() * 0.45 };
      });
    };

    const readColors = () => {
      const base = rgbOf(getComputedStyle(sky).color);
      const mix = (to: number[]) => `rgb(${base.map((v, i) => Math.round(v + (to[i] - v) * LEAN)).join(" ")})`;
      inks = [mix(base), ...TINTS[base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11 > 127 ? "light" : "dark"].map(mix)];
    };

    /* ----- what the person is doing ----- */

    let over = false, focused = false, down = false, tapped = false;
    let spinning = false, spunAt = 0;
    let shown = 0; // the first fade in, 0 to 1
    let power = 0; // how strong the light is, 0 to 1
    let spread = 0; // how far it has spread from the pointer, 0 to 1
    let turn = DRIFT; // how fast the sky turns now
    let trail = REST_TRAIL; // how long the trails are now
    const p = { x: 0, y: 0 }; // the pointer
    const c = { x: 0, y: 0 }; // the still point the sky turns round
    const l = { x: 0, y: 0 }; // the middle of the light
    const home = () => {
      c.x = w * HOME[0];
      c.y = h * HOME[1];
    };
    let last = 0, raf = 0, seen = true;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);

      // Every star is an arc round the still point: faint where it was, bright where it is.
      ctx.lineCap = "butt";
      ctx.lineWidth = 1;
      const paths = inks.map(() => LEVELS.map(() => new Path2D()));
      const pad = 3;
      for (const s of stars) {
        const dx = s.x - c.x, dy = s.y - c.y, d = Math.hypot(dx, dy);
        const len = trail * s.long;
        const seenNow = s.x > -pad && s.y > -pad && s.x < w + pad && s.y < h + pad;
        // An arc is never longer than the way to the pill: too far off, and none of it can show.
        if (!seenNow && Math.hypot(Math.max(-s.x, 0, s.x - w), Math.max(-s.y, 0, s.y - h)) > len * d + pad) continue;
        const a = Math.atan2(dy, dx);
        const parts = len * d < 3 ? 1 : 5;
        for (let i = 0; i < parts; i++) {
          const ink = s.bright * (parts === 1 ? 1 : 0.16 + 0.84 * ((i + 1) / parts) ** 1.7);
          let k = 0;
          while (k < LEVELS.length - 1 && LEVELS[k] < ink) k++;
          const path = paths[s.tint][k];
          const from = a - len * (1 - i / parts), to = a - len * (1 - (i + 1) / parts);
          path.moveTo(c.x + Math.cos(from) * d, c.y + Math.sin(from) * d);
          path.arc(c.x, c.y, d, from, Math.max(to, from + 1 / Math.max(d, 1)));
        }
      }
      paths.forEach((row, t) => {
        ctx.strokeStyle = inks[t];
        row.forEach((path, k) => {
          ctx.globalAlpha = LEVELS[k];
          ctx.stroke(path);
        });
      });

      // Faint everywhere, full strength where the light has reached.
      const low = shown * REST, high = shown * (REST + (1 - REST) * power);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "destination-in";
      if (power > 0 && spread < 1) {
        const far = Math.hypot(Math.max(l.x, w - l.x), Math.max(l.y, h - l.y)) + SOFT;
        const r = (1 - (1 - spread) ** 1.8) * far;
        const middle = low + (high - low) * Math.min(1, r / SOFT);
        const glow = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, far);
        glow.addColorStop(0, `rgb(0 0 0 / ${middle})`);
        glow.addColorStop(clamp((r - SOFT) / far, 0, 1), `rgb(0 0 0 / ${middle})`);
        glow.addColorStop(clamp(r / far, 0, 1), `rgb(0 0 0 / ${low})`);
        ctx.fillStyle = glow;
      } else ctx.fillStyle = `rgb(0 0 0 / ${high})`;
      ctx.fillRect(0, 0, w, h);

      // Lit stars hold back behind the label, so it always reads.
      if (power > 0) {
        const hold = CALM * power * spread;
        const calm = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        calm.addColorStop(0, `rgb(0 0 0 / ${hold})`);
        calm.addColorStop(0.6, `rgb(0 0 0 / ${hold * 0.9})`);
        calm.addColorStop(1, "rgb(0 0 0 / 0)");
        ctx.globalCompositeOperation = "destination-out";
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(words / 2 + 14, 18);
        ctx.fillStyle = calm;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    };

    /* ----- the loop ----- */

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const still = reduceMq.matches;
      size();

      if (spinning && !down && now - spunAt > HOLD_MS) {
        spinning = false;
        if (tapped) over = tapped = false;
      }
      const on = !btn.disabled && (over || focused || down || spinning);
      const lit = on ? 1 : 0;
      power = clamp(power + ((on ? 1 : -1) * dt) / (still ? 180 : on ? 200 : DIM_MS), 0, 1);

      if (still || btn.disabled) {
        // Reduced motion: a still photograph of the trails that only fades up and down.
        home();
        shown = spread = 1;
        turn = DRIFT;
        trail = still ? TRAIL * 0.8 : REST_TRAIL;
      } else {
        shown = Math.min(1, shown + dt / ARRIVE_MS);
        spread = power <= 0 ? 0 : on ? Math.min(1, spread + dt / LIGHT_MS) : spread;
        l.x = ease(l.x, p.x, dt, LIGHT_FOLLOW_MS);
        l.y = ease(l.y, p.y, dt, LIGHT_FOLLOW_MS);
        c.x = ease(c.x, on ? p.x : w * HOME[0], dt, on ? FOLLOW_MS : HOME_MS);
        c.y = ease(c.y, on ? p.y : h * HOME[1], dt, on ? FOLLOW_MS : HOME_MS);
        const longest = spinning ? SPIN_TRAIL : on ? TRAIL : REST_TRAIL;
        turn = ease(turn, spinning ? SPIN : on ? TURN : DRIFT, dt, spinning ? SPIN_MS : CALM_MS);
        trail = ease(trail, longest, dt, spinning ? SPIN_MS * 1.7 : trail > longest ? CALM_MS : TRAIL_MS);
        // The sky turns. A star that drifts off the patch comes back on the other side.
        const a = (turn * dt) / 1000, cos = Math.cos(a), sin = Math.sin(a);
        for (const s of stars) {
          const dx = s.x - c.x, dy = s.y - c.y;
          s.x = c.x + dx * cos - dy * sin;
          s.y = c.y + dx * sin + dy * cos;
          const ox = s.x - w / 2, oy = s.y - h / 2;
          if (ox * ox + oy * oy > (reach + 40) ** 2) {
            s.x = w / 2 - ox * 0.97;
            s.y = h / 2 - oy * 0.97;
          }
        }
      }
      draw();
      // By itself the sky never stops turning. Still, it only draws while it fades.
      if (still || btn.disabled ? power !== lit || spinning : true) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (raf || !seen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    /* ----- pointer, touch and keys ----- */

    const place = (x: number, y: number) => {
      const box = btn.getBoundingClientRect(), k = box.width / btn.offsetWidth || 1;
      p.x = (x - box.left) / k - 1;
      p.y = (y - box.top) / k - 1;
      if (power <= 0) Object.assign(l, p);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || btn.disabled) return;
      place(e.clientX, e.clientY);
      over = true;
      tapped = false;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (over) place(e.clientX, e.clientY);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") over = false;
    };
    let pressedAt = -1e4;
    const press = (e: PointerEvent) => {
      if (btn.disabled || e.button !== 0) return;
      pressedAt = performance.now();
      place(e.clientX, e.clientY);
      down = spinning = true;
      spunAt = pressedAt;
      if (e.pointerType === "touch") over = tapped = true;
      wake();
    };
    const release = () => {
      if (down) pressedAt = performance.now();
      down = false;
    };
    const cancel = () => {
      if (!down && !tapped) return;
      down = spinning = false;
      if (tapped) over = tapped = false;
    };
    const centre = () => {
      p.x = btn.offsetWidth / 2;
      p.y = btn.offsetHeight / 2;
      if (power <= 0) Object.assign(l, p);
    };
    const keydown = (e: KeyboardEvent) => {
      if (btn.disabled || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      pressedAt = performance.now();
      if (!over) centre();
      down = spinning = true;
      spunAt = pressedAt;
      wake();
    };
    const click = () => {
      // Clicked by code or a screen reader: play one tap.
      if (btn.disabled || performance.now() - pressedAt < 600) return;
      if (!over) {
        centre();
        over = tapped = true;
      }
      spinning = true;
      spunAt = performance.now();
      wake();
    };
    const focus = () => {
      // A mouse or finger press focuses it too, and that is no reason to stay awake.
      if (down || performance.now() - pressedAt < 600 || !btn.matches(":focus-visible")) return;
      if (!over) centre();
      focused = true;
      wake();
    };
    const blur = () => {
      focused = false;
      release();
    };

    /* ----- everything outside ----- */

    const refresh = () => {
      readColors();
      wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) {
        wake();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const vis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    };
    const mo = new MutationObserver(refresh);
    const mq = matchMedia("(prefers-color-scheme: dark)");

    btn.addEventListener("pointerenter", enter);
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerleave", leave);
    btn.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", cancel);
    btn.addEventListener("keydown", keydown);
    btn.addEventListener("keyup", release);
    btn.addEventListener("click", click);
    btn.addEventListener("focus", focus);
    btn.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
    const ro = new ResizeObserver(wake);
    io.observe(btn);
    ro.observe(btn);
    ro.observe(label);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    mo.observe(btn, { attributes: true, attributeFilter: ["style", "class", "disabled"] });
    mq.addEventListener("change", refresh);
    reduceMq.addEventListener("change", refresh);
    refresh();

    return () => {
      cancelAnimationFrame(raf);
      btn.removeEventListener("pointerenter", enter);
      btn.removeEventListener("pointermove", move);
      btn.removeEventListener("pointerleave", leave);
      btn.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", cancel);
      btn.removeEventListener("keydown", keydown);
      btn.removeEventListener("keyup", release);
      btn.removeEventListener("click", click);
      btn.removeEventListener("focus", focus);
      btn.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", vis);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", refresh);
      reduceMq.removeEventListener("change", refresh);
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <button
        ref={button}
        type={type}
        className={className ? `stb ${className}` : "stb"}
        style={
          {
            ...(color ? { "--stb-fill": color } : null),
            ...(textColor ? { "--stb-text": textColor } : null),
            ...(starColor ? { "--stb-star": starColor } : null),
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        <span ref={skyRef} className="stb-sky" aria-hidden="true">
          <canvas ref={canvasRef} width={0} height={0} />
        </span>
        <span ref={labelRef} className="stb-label">
          {children}
        </span>
      </button>
    </>
  );
});
