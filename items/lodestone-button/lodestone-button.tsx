"use client";

/**
 * Lodestone button, from Impeccable.
 *
 * Its outline is made of iron filings, and your pointer is a magnet. Point at
 * it and the filings are pushed away into a spiked ring around the pointer.
 * Press, and the magnet turns over: every filing near it rushes in and stands
 * on end round the tip. Let go and they burst back out and settle into the
 * outline again.
 *
 * No packages: one canvas inside the button, and one requestAnimationFrame
 * loop that only runs while the filings move and are on screen.
 */

import { forwardRef, useEffect, useImperativeHandle, useRef, type ButtonHTMLAttributes, type CSSProperties } from "react";

export type LodestoneButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** The plate the filings lie on. Any CSS color, including var(--…). Default: the page background. */
  color?: string;
  /** The filings. Default: the page's text color. */
  filingsColor?: string;
  /** The label color. Default: the same as the filings. */
  textColor?: string;
};

/* ---------- tuning (the design: keep as written) ---------- */

const OVER = 14; // px of room around the button for filings that stand past the edge
const EDGE_STEP = 0.8; // px of border per filing
const EDGE_WIDE = 1.1; // px the outline spreads either side
const GRID = 3.3; // px between the filings hidden on the plate
const MOST = 3200; // never more filings than this
const LONG = 4; // px, one filing
const THIN = 0.75; // px, how thick it is
const PUSH_IN = 14; // px, the empty circle round the pointer
const PUSH_OUT = 33; // px, how far the push reaches
const PULL_OUT = 58; // px, how far the pull reaches when pressed
const LEAN = 7; // px, how far the outline bends in toward the pull (it never leaves, so the button keeps its shape)
const SPIKES = 20; // the filings gather into this many points
const WAKE_MS = 640; // the magnet comes up to strength
const LEAVE_MS = 240; // and lets go
const FLIP_MS = 170; // it turns over on press
const HOLD_MS = 260; // a quick click still shows the pull this long
const SPRING = 0.075; // how hard a filing is drawn to its place, each 60th of a second
const DRAG = 0.74; // how much speed it keeps
const BURST = 4.6; // px a step, the kick outward when you let go
const QUIET = 0.26; // how strong filings stay behind the label

/** Styles that can't be inline: the plate, press, focus, disabled and reduced motion. */
const CSS = `
.ldb { --ldb-p: var(--ldb-plate, var(--background, var(--bg, rgb(255 255 255)))); --ldb-i: var(--ldb-iron, var(--foreground, var(--fg, rgb(17 17 17)))); position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 0; max-width: 100%; height: 48px; padding: 0 34px; border: 0; border-radius: 14px; background: var(--ldb-p); color: var(--ldb-text, var(--ldb-i)); font: inherit; font-size: 16px; line-height: 24px; font-weight: 500; letter-spacing: .01em; cursor: pointer; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: scale .22s cubic-bezier(.23,1,.32,1); }
.ldb-field { position: absolute; top: -${OVER}px; left: 0; pointer-events: none; }
.ldb-tint { position: absolute; width: 0; height: 0; color: var(--ldb-i); }
.ldb-label { position: relative; z-index: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 0 3px var(--ldb-p), 0 0 6px var(--ldb-p); }
.ldb:active:not(:disabled) { scale: .97; }
.ldb:focus-visible { outline: 2px solid var(--ldb-i); outline-offset: 4px; }
.ldb:disabled { opacity: .45; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  .ldb { transition: none; }
  .ldb:active:not(:disabled) { scale: 1; }
}`;

/* ---------- small helpers ---------- */

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Repeatable random numbers, so the same button always gets the same filings. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Filing = {
  hx: number; hy: number; ha: number; // home: where it lies at rest, and which way
  x: number; y: number; vx: number; vy: number; a: number; // now
  edge: boolean; // part of the outline (always seen) or hidden on the plate until pushed
  own: number; // 0.75 to 1.25: each one answers at its own pace
  long: number; ink: number; quiet: number;
};

/* ---------- the button ---------- */

export const LodestoneButton = forwardRef<HTMLButtonElement, LodestoneButtonProps>(function LodestoneButton(
  { color, filingsColor, textColor, className, style, children, type = "button", ...rest },
  forwarded,
) {
  const button = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  useImperativeHandle(forwarded, () => button.current!, []);

  useEffect(() => {
    const btn = button.current, canvas = canvasRef.current, tint = tintRef.current, label = labelRef.current;
    const ctx = canvas?.getContext("2d");
    if (!btn || !canvas || !tint || !label || !ctx) return;

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let filings: Filing[] = [];
    let iron = "";
    let sizeKey = "", homeKey = "", dpr = 1, padL = 0;

    /** Lays every filing in its place: a rough line round the edge, and a hidden layer on the plate. */
    const lay = (w: number, h: number, r: number) => {
      const roll = dice(4211);
      const old = filings;
      filings = [];
      const lx = label.offsetLeft, ly = label.offsetTop, lw = label.offsetWidth, lh = label.offsetHeight;
      const add = (hx: number, hy: number, ha: number, edge: boolean) => {
        // Calm behind the label, so it always reads.
        const out = Math.max(lx - hx, hx - lx - lw, ly + 2 - hy, hy - ly - lh + 2, 0);
        const f: Filing = {
          hx, hy, ha, x: hx, y: hy, vx: 0, vy: 0, a: ha, edge,
          own: 0.75 + roll() * 0.5, long: LONG * (0.7 + roll() * 0.6), ink: 0.55 + roll() * 0.45, quiet: out,
        };
        filings.push(f);
      };
      const W = w - 3, H = h - 3, R = Math.max(0, r - 1.5);
      const sides = [W - 2 * R, (Math.PI / 2) * R, H - 2 * R, (Math.PI / 2) * R];
      const round = 2 * (sides[0] + sides[1] + sides[2] + sides[3]);
      const n = Math.min(MOST / 2, Math.round(round / EDGE_STEP));
      for (let i = 0; i < n; i++) {
        let d = (i / n) * round, k = 0;
        while (d > sides[k % 4]) d -= sides[k++ % 4];
        const half = k >= 4, s = k % 4;
        // One half of the border, turned round for the other half.
        let x = 0, y = 0, a = 0;
        if (s === 0) { x = R + d; y = 0; }
        else if (s === 1) { a = d / (R || 1); x = W - R + Math.sin(a) * R; y = R - Math.cos(a) * R; }
        else if (s === 2) { a = Math.PI / 2; x = W; y = R + d; }
        else { a = Math.PI / 2 + d / (R || 1); x = W - R + Math.sin(a) * R; y = H - R - Math.cos(a) * R; }
        if (half) { x = W - x; y = H - y; a += Math.PI; }
        const off = (roll() + roll() - 1) * EDGE_WIDE;
        add(1.5 + x + Math.sin(a) * off, 1.5 + y - Math.cos(a) * off, a + (roll() - 0.5) * 0.7, true);
      }
      const step = Math.max(GRID, Math.sqrt((w * h) / (MOST - n)));
      for (let y = 5; y < h - 4; y += step)
        for (let x = 5; x < w - 4; x += step) add(x + (roll() - 0.5) * step, y + (roll() - 0.5) * step, roll() * TAU, false);
      // A resize mid-move keeps every filing where it was.
      if (old.length === filings.length) old.forEach((o, i) => Object.assign(filings[i], { x: o.x, y: o.y, vx: o.vx, vy: o.vy, a: o.a }));
    };

    const size = () => {
      const w = btn.offsetWidth, h = btn.offsetHeight;
      const r = Math.min(parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0, w / 2, h / 2);
      // Reach past the button only as far as the screen allows, so the page never scrolls sideways.
      const box = btn.getBoundingClientRect();
      const k = w ? box.width / w || 1 : 1;
      const pl = Math.floor(clamp(box.left / k, 0, OVER));
      const pr = Math.floor(clamp((document.documentElement.clientWidth - box.right) / k, 0, OVER));
      const d = Math.min(2, window.devicePixelRatio || 1);
      const home = [w, h, r, label.offsetLeft, label.offsetWidth].join();
      const key = [home, pl, pr, d].join();
      if (key === sizeKey) return;
      sizeKey = key;
      padL = pl;
      dpr = d;
      canvas.style.left = `${-pl}px`;
      canvas.style.width = `${w + pl + pr}px`;
      canvas.style.height = `${h + OVER * 2}px`;
      canvas.width = Math.max(1, Math.round((w + pl + pr) * d));
      canvas.height = Math.max(1, Math.round((h + OVER * 2) * d));
      if (home !== homeKey && w && h) {
        homeKey = home;
        lay(w, h, r);
      }
    };

    /* ----- what the person is doing ----- */

    let over = false, focused = false, down = false, tapped = false;
    let owed = false; // let go early: the pull still plays once, so a quick click never goes unanswered
    let pulling = false; // the magnet is turned over
    let pulledAt = 0;
    let force = 0; // 0 no magnet, 1 full strength
    let flip = 0; // 0 pushes, 1 pulls
    const p = { x: 0, y: 0 }; // the pointer
    const m = { x: 0, y: 0 }; // the magnet, a breath behind it
    let clock = 0, last = 0, left = 0, raf = 0, seen = true;

    /** Moves every filing one 60th of a second. Returns how much is still moving. */
    const step = () => {
      m.x += (p.x - m.x) * 0.24;
      m.y += (p.y - m.y) * 0.24;
      const F = smooth(force), M = smooth(flip);
      let moving = 0;
      for (const f of filings) {
        let tx = f.hx, ty = f.hy, ta = f.ha;
        if (F > 0) {
          const dx = f.hx - m.x, dy = f.hy - m.y, d = Math.hypot(dx, dy) || 0.01;
          const reach = PUSH_OUT + (PULL_OUT - PUSH_OUT) * M;
          if (d < reach) {
            let t = Math.atan2(dy, dx);
            const s = t * SPIKES + clock * 0.5;
            const point = 0.5 + 0.5 * Math.cos(s); // 1 on a spike, 0 between two
            t -= Math.sin(s) * (0.55 / SPIKES);
            // Pushed out to a ring, or pulled in to a ball: both stand in spikes, and the outline leans in.
            const out = PUSH_IN + (PUSH_OUT - PUSH_IN) * (d / PUSH_OUT) ** 1.5 * (0.62 + 0.5 * point);
            const near = 1 - d / PULL_OUT;
            const pull = f.edge ? d - LEAN * near ** 0.7 * (0.55 + 0.9 * point) : 5 + (d / PULL_OUT) ** 1.25 * PULL_OUT * (0.42 + 0.34 * point);
            const e = d < PUSH_OUT ? out + (pull - out) * M : d + (pull - d) * M;
            tx += (m.x + Math.cos(t) * e - tx) * F;
            ty += (m.y + Math.sin(t) * e - ty) * F;
            if (F > 0.15) ta = t;
          }
        }
        f.vx = (f.vx + (tx - f.x) * SPRING * f.own) * DRAG;
        f.vy = (f.vy + (ty - f.y) * SPRING * f.own) * DRAG;
        f.x += f.vx;
        f.y += f.vy;
        // A filing has no front, so it turns the short way to lie along the field.
        const turn = ((((ta - f.a) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
        f.a += turn * 0.2 * f.own;
        moving = Math.max(moving, Math.abs(f.vx) + Math.abs(f.vy), Math.abs(turn) * 0.4);
      }
      return moving;
    };

    /** Let go: every filing round the tip is thrown outward. */
    const burst = () => {
      for (const f of filings) {
        const dx = f.x - m.x, dy = f.y - m.y, d = Math.hypot(dx, dy) || 0.01;
        if (d > PULL_OUT) continue;
        const hx = f.hx - m.x, hy = f.hy - m.y, hd = Math.hypot(hx, hy) || 0.01;
        const kick = BURST * f.own * (1 - d / PULL_OUT);
        f.vx += (hx / hd) * kick;
        f.vy += (hy / hd) * kick;
      }
    };

    const LEVELS = [0.12, 0.26, 0.42, 0.6, 0.8, 1];
    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, padL * dpr, OVER * dpr);
      ctx.lineCap = "round";
      ctx.lineWidth = THIN;
      ctx.strokeStyle = iron;
      const F = smooth(force);
      const lx = label.offsetLeft - 2, rx = lx + label.offsetWidth + 4, ty = label.offsetTop + 3, by = ty + label.offsetHeight - 6;
      const paths = LEVELS.map(() => new Path2D());
      const used = LEVELS.map(() => false);
      for (const f of filings) {
        const gone = Math.hypot(f.x - f.hx, f.y - f.hy);
        // The outline is always there; the hidden layer shows as it is moved.
        let ink = f.edge ? (0.58 + 0.42 * F) * f.ink : clamp((gone - 0.6) / 7, 0, 1) * f.ink * 0.9;
        if (ink < 0.05) continue;
        const out = Math.max(lx - f.x, f.x - rx, ty - f.y, f.y - by, 0);
        ink *= QUIET + (1 - QUIET) * clamp(out / 9, 0, 1);
        let k = 0;
        while (k < LEVELS.length - 1 && LEVELS[k] < ink) k++;
        const cx = (Math.cos(f.a) * f.long) / 2, cy = (Math.sin(f.a) * f.long) / 2;
        paths[k].moveTo(f.x - cx, f.y - cy);
        paths[k].lineTo(f.x + cx, f.y + cy);
        used[k] = true;
      }
      LEVELS.forEach((alpha, k) => {
        if (!used[k]) return;
        ctx.globalAlpha = alpha;
        ctx.stroke(paths[k]);
      });
      ctx.globalAlpha = 1;
    };

    const rest = () => {
      for (const f of filings) Object.assign(f, { x: f.hx, y: f.hy, a: f.ha, vx: 0, vy: 0 });
    };

    /* ----- the loop ----- */

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now));
      last = now;
      clock += dt / 1000;
      const still = reduceMq.matches;

      if ((down || owed) && !pulling && force > 0.5) {
        pulling = true;
        owed = false;
        pulledAt = now;
      }
      if (pulling && !down && now - pulledAt > HOLD_MS) {
        pulling = false;
        if (!still) burst();
        if (tapped) over = tapped = false;
      }
      const on = !btn.disabled && (over || focused || down || owed || pulling);
      force = clamp(force + ((on ? 1 : -1) * dt) / (on ? (tapped || down ? WAKE_MS * 0.45 : WAKE_MS) : LEAVE_MS), 0, 1);
      flip = clamp(flip + ((pulling ? 1 : -1) * dt) / FLIP_MS, 0, 1);

      size();
      let moving = 0;
      if (still) rest(); // reduced motion: the outline only gets stronger
      else {
        left += dt;
        while (left >= 16.6) {
          moving = step();
          left -= 16.6;
        }
      }
      draw();
      if (still ? on && force < 1 || force > 0 && !on : on || force > 0 || flip > 0 || moving > 0.012 || left > 0 && dt === 0) raf = requestAnimationFrame(tick);
      else {
        last = left = 0;
        if (!on) {
          rest();
          draw();
        }
      }
    };
    const wake = () => {
      if (raf || !seen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    /* ----- pointer, touch and keys ----- */

    const place = (x: number, y: number) => {
      const box = btn.getBoundingClientRect(), k = box.width / btn.offsetWidth || 1;
      p.x = (x - box.left) / k;
      p.y = (y - box.top) / k;
      if (force <= 0) Object.assign(m, p);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || btn.disabled) return;
      place(e.clientX, e.clientY);
      over = true;
      tapped = false;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (over || down) place(e.clientX, e.clientY);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") over = false;
    };
    let pressedAt = -1e4;
    const press = (e: PointerEvent) => {
      if (btn.disabled || e.button !== 0) return;
      pressedAt = performance.now();
      place(e.clientX, e.clientY);
      down = true;
      if (e.pointerType === "touch") over = tapped = true;
      wake();
    };
    const release = () => {
      if (!down) return;
      down = false;
      pressedAt = performance.now();
      if (!pulling) owed = true;
    };
    const cancel = () => {
      if (!down && !tapped) return;
      down = owed = pulling = false;
      if (tapped) over = tapped = false;
    };
    const centre = () => {
      p.x = btn.offsetWidth / 2;
      p.y = btn.offsetHeight;
      if (force <= 0) Object.assign(m, p);
    };
    const keydown = (e: KeyboardEvent) => {
      if (btn.disabled || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      pressedAt = performance.now();
      if (!over) {
        centre();
        tapped = !focused;
      }
      down = true;
      wake();
    };
    const click = () => {
      // Clicked by code or a screen reader: play one tap.
      if (btn.disabled || performance.now() - pressedAt < 600) return;
      if (!over) {
        centre();
        over = tapped = true;
      }
      owed = true;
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
      iron = getComputedStyle(tint).color;
      size();
      if (raf) return;
      draw();
      if (force > 0) wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) {
        if (force > 0 || over || focused) wake();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const vis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (force > 0 || over || focused) wake();
    };
    const ro = new ResizeObserver(refresh);
    const mo = new MutationObserver(refresh);
    const mq = matchMedia("(prefers-color-scheme: dark)");

    btn.addEventListener("pointerenter", enter);
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerleave", leave);
    btn.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("resize", refresh);
    btn.addEventListener("keydown", keydown);
    btn.addEventListener("keyup", release);
    btn.addEventListener("click", click);
    btn.addEventListener("focus", focus);
    btn.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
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
      window.removeEventListener("resize", refresh);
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
        className={className ? `ldb ${className}` : "ldb"}
        style={
          {
            ...(color ? { "--ldb-plate": color } : null),
            ...(filingsColor ? { "--ldb-iron": filingsColor } : null),
            ...(textColor ? { "--ldb-text": textColor } : null),
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        <canvas ref={canvasRef} className="ldb-field" width={0} height={0} aria-hidden="true" />
        <span ref={tintRef} className="ldb-tint" aria-hidden="true" />
        <span ref={labelRef} className="ldb-label">
          {children}
        </span>
      </button>
    </>
  );
});
