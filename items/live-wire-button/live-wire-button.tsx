"use client";

/**
 * Live Wire button, from Impeccable.
 *
 * A dark pill with an open circuit round its edge. Point at it and a wire of
 * light wakes on the far side, its two ends run round the border toward your
 * pointer and stop just short of each other, straining to touch. The gap
 * follows the pointer. Press, and the ends meet: the loose strands pull tight
 * into one clean line and a pulse of light runs the whole ring. Let go and the
 * wire twangs like a plucked string and opens again.
 *
 * No packages: one canvas around the button, and one requestAnimationFrame
 * loop that only runs while the wire is lit and on screen.
 */

import { forwardRef, useEffect, useImperativeHandle, useRef, type ButtonHTMLAttributes, type CSSProperties } from "react";

export type LiveWireButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** The fill of the pill. Any CSS color, including var(--…). Default: near black. */
  color?: string;
  /** The label color. Default: soft white. */
  textColor?: string;
  /** The color of the wire. Its strands take this color and its close neighbors. Default: violet, ice and peach. */
  wireColor?: string;
};

/* ---------- tuning (the design: keep as written) ---------- */

const OVER = 18; // px of room around the button for the light
const OPEN_MS = 900; // the two ends run round the border to your pointer
const TAP_OPEN_MS = 460; // the same run when a tap or key asks for it
const LEAVE_MS = 280; // the ends run back when you leave
const SHUT_MS = 260; // the ends jump together on press
const PART_MS = 520; // and come apart again
const HOLD_MS = 200; // a quick click still shows the closed ring this long
const GAP = 36; // px between the two ends
const LOOSE = 4.2; // px the strands wander off the edge
const FOLLOW_MS = 190; // how far the gap trails behind the pointer
const PULSE_MS = 620; // the light that runs round the ring when it closes
const TWANG_MS = 210; // how quickly the plucked string calms down
const TWANG = 2.6; // px, how far it swings
const GLOW = 12; // layers of soft light
const FAR = 0.94; // how much of the run is done before the ends may close

/** Violet, ice and peach, then the white core drawn last. */
const STRANDS: [number, number, number][] = [
  [146, 112, 255],
  [120, 205, 255],
  [255, 172, 134],
  [146, 112, 255],
];

/** Styles that can't be inline: the pill, press, focus, disabled and reduced motion. */
const CSS = `
.lwb { position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 0; max-width: 100%; height: 44px; padding: 0 26px; border: 0; border-radius: 999px; background: var(--lwb-fill, rgb(13 13 16)); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .1), inset 0 1px 0 rgb(255 255 255 / .1), 0 1px 2px rgb(0 0 0 / .2), 0 6px 16px -8px rgb(0 0 0 / .35); color: var(--lwb-text, rgb(246 246 250)); font: inherit; font-size: 15px; line-height: 24px; font-weight: 500; letter-spacing: .01em; cursor: pointer; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: scale .22s cubic-bezier(.23,1,.32,1); }
.lwb-wire { position: absolute; top: -${OVER}px; left: 0; pointer-events: none; }
.lwb-tint { position: absolute; width: 0; height: 0; color: var(--lwb-wire, transparent); }
.lwb-label { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.lwb-label > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lwb:active:not(:disabled) { scale: .97; }
.lwb:focus-visible { outline: 2px solid var(--lwb-wire, rgb(146 112 255)); outline-offset: 5px; }
.lwb:disabled { opacity: .5; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  .lwb { transition: none; }
  .lwb:active:not(:disabled) { scale: 1; }
}`;

/* ---------- small helpers ---------- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The shortest way round from lap `a` to lap `b`, -0.5 to 0.5. */
const turn = (a: number, b: number) => ((((b - a) % 1) + 1.5) % 1) - 0.5;

/** Any CSS color as [r, g, b, a], worked out by painting it, so every color format works. */
let probe: CanvasRenderingContext2D | null = null;
function rgbaOf(color: string): number[] {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return [0, 0, 0, 0];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  return Array.from(probe.getImageData(0, 0, 1, 1).data);
}

/** The same color with its hue turned by `deg`, kept light enough to glow on a dark pill. */
function neighbor([r, g, b]: number[], deg: number): [number, number, number] {
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, d = max - min;
  let h = 0;
  if (d) {
    if (max === r / 255) h = ((g - b) / 255 / d) % 6;
    else if (max === g / 255) h = (b - r) / 255 / d + 2;
    else h = (r - g) / 255 / d + 4;
  }
  h = (h * 60 + deg + 720) % 360;
  const l0 = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
  const l = clamp(l0, 0.62, 0.86);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((l - c / 2 + c * (1 - clamp(Math.min(k, 4 - k), 0, 1))) * 255);
  };
  return [f(5), f(3), f(1)];
}

type Point = { x: number; y: number; nx: number; ny: number };

/* ---------- the button ---------- */

export const LiveWireButton = forwardRef<HTMLButtonElement, LiveWireButtonProps>(function LiveWireButton(
  { color, textColor, wireColor, className, style, children, type = "button", ...rest },
  forwarded,
) {
  const button = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef<HTMLSpanElement>(null);
  useImperativeHandle(forwarded, () => button.current!, []);

  useEffect(() => {
    const btn = button.current, canvas = canvasRef.current, tint = tintRef.current;
    const ctx = canvas?.getContext("2d");
    if (!btn || !canvas || !tint || !ctx) return;

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let strands = STRANDS;

    /* ----- the border, one point per px, clockwise from the top centre ----- */

    let line: Point[] = [];
    let sizeKey = "", dpr = 1, padL = 0, padR = 0;

    const size = () => {
      const w = btn.offsetWidth, h = btn.offsetHeight;
      const r = Math.min(parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0, w / 2, h / 2);
      // Reach past the button only as far as the screen allows, so the page never scrolls sideways.
      const box = btn.getBoundingClientRect();
      const k = w ? box.width / w || 1 : 1;
      const pl = Math.floor(clamp(box.left / k, 0, OVER));
      const pr = Math.floor(clamp((document.documentElement.clientWidth - box.right) / k, 0, OVER));
      const d = Math.min(2, window.devicePixelRatio || 1);
      const key = [w, h, r, pl, pr, d].join();
      if (key === sizeKey) return;
      sizeKey = key;
      padL = pl;
      padR = pr;
      dpr = d;
      canvas.style.left = `${-pl}px`;
      canvas.style.width = `${w + pl + pr}px`;
      canvas.style.height = `${h + OVER * 2}px`;
      canvas.width = Math.max(1, Math.round((w + pl + pr) * d));
      canvas.height = Math.max(1, Math.round((h + OVER * 2) * d));
      // The line runs 1px inside the edge.
      const x0 = 1, y0 = 1, W = w - 2, H = h - 2, R = Math.max(0, r - 1);
      line = [];
      const straight = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
        const n = Math.round(Math.hypot(bx - ax, by - ay));
        for (let i = 0; i < n; i++) line.push({ x: ax + ((bx - ax) * i) / n, y: ay + ((by - ay) * i) / n, nx, ny });
      };
      const corner = (cx: number, cy: number, a0: number) => {
        const n = Math.round((Math.PI / 2) * R);
        for (let i = 0; i < n; i++) {
          const a = a0 + ((Math.PI / 2) * i) / n;
          line.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, nx: Math.cos(a), ny: Math.sin(a) });
        }
      };
      straight(x0 + W / 2, y0, x0 + W - R, y0, 0, -1);
      corner(x0 + W - R, y0 + R, -Math.PI / 2);
      straight(x0 + W, y0 + R, x0 + W, y0 + H - R, 1, 0);
      corner(x0 + W - R, y0 + H - R, 0);
      straight(x0 + W - R, y0 + H, x0 + R, y0 + H, 0, 1);
      corner(x0 + R, y0 + H - R, Math.PI / 2);
      straight(x0, y0 + H - R, x0, y0 + R, -1, 0);
      corner(x0 + R, y0 + R, Math.PI);
      straight(x0 + R, y0, x0 + W / 2, y0, 0, -1);
    };

    const readColors = () => {
      const c = rgbaOf(getComputedStyle(tint).color);
      strands = c[3] ? [neighbor(c, 0), neighbor(c, -26), neighbor(c, 26), neighbor(c, 0)] : STRANDS;
    };

    /** The point on the border at `lap` (wraps round), as an index. */
    const at = (lap: number) => line[Math.floor((((lap % 1) + 1) % 1) * line.length) % line.length];

    /* ----- what the person is doing ----- */

    let over = false; // the pointer is on it
    let focused = false; // reached with the keyboard
    let down = false; // held
    let tapped = false; // a tap or key started this, so it runs quicker and leaves by itself
    let owed = false; // let go before the ends arrived: they still meet once, so a quick click never goes unanswered
    let closing = false; // the ends are meeting, or closed
    let closedAt = 0;
    const p = { x: 0, y: 0 };

    let grow = 0; // 0 dark, 1 the ends have arrived
    let shut = 0; // 0 open, 1 the ends have met
    let gapAt = 0; // where the gap is, in laps (keeps counting, never wraps)
    let goal = 0; // where the pointer wants it
    let pulse = 1; // the light running round after it closes, 0 to 1
    let twang = -1; // ms since it was let go, -1 when still
    let spark = { t: 9999, wait: 700, seed: 1 }; // the little threads that jump the gap
    let clock = 0, last = 0, raf = 0, seen = true;

    /** Picks the edge point nearest the pointer. It only jumps to the other side when that side is clearly nearer. */
    const aim = (now = false) => {
      const n = line.length;
      if (!n) return;
      let best = 0, bd = Infinity, near = 0, nd = Infinity;
      const g = (((goal % 1) + 1) % 1) * n;
      for (let i = 0; i < n; i += 2) {
        const d = Math.hypot(line[i].x - p.x, line[i].y - p.y);
        if (d < bd) { bd = d; best = i; }
        if (Math.abs(turn(g / n, i / n)) < 0.12 && d < nd) { nd = d; near = i; }
      }
      const to = (now || bd < nd - 7 ? best : near) / n;
      if (now) goal = gapAt = to;
      else goal += turn(goal, to);
    };

    /* ----- drawing ----- */

    const X = (q: Point, o: number) => padL + q.x + q.nx * o;
    const Y = (q: Point, o: number) => OVER + q.y + q.ny * o;

    /** How far strand `i` sits off the edge, `d` px along the border. */
    const wander = (d: number, i: number) =>
      Math.sin(d * 0.052 + clock * 1.5 + i * 1.9) * 0.5 +
      Math.sin(d * 0.097 - clock * 2.1 + i * 4.4) * 0.32 +
      Math.sin(d * 0.19 + clock * 2.9 + i * 3.1) * 0.18;

    const draw = () => {
      size();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const n = line.length;
      if (!n || grow <= 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = ctx.lineCap = "round";

      const still = reduceMq.matches;
      const s = still ? 1 : smooth(shut);
      const run = still ? 1 : smooth(grow);
      const gap = (GAP * (1 - s)) / n;
      // Both ends start on the far side of the pointer and run toward the gap.
      const half = run * (0.5 - (still ? 0 : gap / 2));
      const mid = gapAt + 0.5;
      const a = Math.round((mid - half) * n), b = Math.round((mid + half) * n);
      const loose = LOOSE * (1 - s) * (still ? 0 : 1);
      const swing = twang >= 0 ? TWANG * Math.exp(-twang / TWANG_MS) * Math.cos((twang / 1000) * Math.PI * 2 * 9) : 0;
      const light = still ? grow : Math.min(1, grow * 6);
      const lit = pulse < 1 ? (1 - pulse) ** 1.5 : 0; // the flash that fades after it closes

      const bead = (q: Point, radius: number, alpha: number) => {
        const x = X(q, 0), y = Y(q, 0), [r, g, c] = strands[0];
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, "rgb(255 255 255 / 1)");
        glow.addColorStop(0.16, "rgb(255 255 255 / .92)");
        glow.addColorStop(0.3, `rgb(${r} ${g} ${c} / .5)`);
        glow.addColorStop(0.6, `rgb(${r} ${g} ${c} / .14)`);
        glow.addColorStop(1, `rgb(${r} ${g} ${c} / 0)`);
        ctx.globalAlpha = clamp(alpha * light, 0, 1);
        ctx.fillStyle = glow;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      };
      const whole = s >= 1 && run >= 1;
      const trace = (i: number, amp: number) => {
        ctx.beginPath();
        for (let j = a; j <= b; j += 2) {
          const q = line[((j % n) + n) % n];
          // Loose in the middle, gathered at both ends.
          const e = whole ? 1 : smooth(clamp(Math.min(j - a, b - j) / 26, 0, 1));
          const o = wander(j, i) * amp * e + swing * Math.sin((j / n - gapAt) * Math.PI * 8);
          if (j === a) ctx.moveTo(X(q, o), Y(q, o));
          else ctx.lineTo(X(q, o), Y(q, o));
        }
        if (whole) ctx.closePath();
      };
      const ink = (c: number[], alpha: number, width: number) => {
        ctx.strokeStyle = `rgb(${c[0]} ${c[1]} ${c[2]})`;
        ctx.globalAlpha = clamp(alpha * light, 0, 1);
        ctx.lineWidth = width;
        ctx.stroke();
      };

      // Soft light first: one line stroked wide to narrow, so it fades out with no visible steps.
      trace(0, loose * 0.6);
      for (let k = 0; k < GLOW; k++) ink(strands[0], (0.034 + 0.03 * lit) * (0.5 + k / GLOW), 25 * (1 - k / GLOW) ** 1.4 + 2);
      // Then each strand, then the white core.
      strands.forEach((c, i) => {
        trace(i, loose);
        ink(c, 0.2, 3.6);
      });
      strands.forEach((c, i) => {
        trace(i, loose);
        ink(c, 0.9, 1.3 + 0.5 * Math.sin(clock * 0.9 + i * 2));
      });
      trace(7, loose * 0.55);
      ink([255, 255, 255], 0.3 + 0.2 * s, 2.6 + 0.8 * s);
      ink([255, 255, 255], 0.95, 1.3 + 0.4 * s);

      // The pulse: two bright spots leave where the ends met and run round to the far side.
      if (pulse < 1 && !still) {
        const far = smooth(pulse) * 0.5;
        for (const dir of [1, -1]) {
          bead(at(gapAt + dir * far), 15, (1 - pulse ** 3) * 0.9);
          for (let k = 0; k < 3; k++) {
            // Its tail: three lines, each shorter and thicker than the last.
            const tail = Math.min(far, 0.16 - k * 0.05);
            ctx.beginPath();
            for (let j = 0; j <= 12; j++) {
              const q = at(gapAt + dir * (far - (tail * j) / 12));
              if (j) ctx.lineTo(X(q, 0), Y(q, 0));
              else ctx.moveTo(X(q, 0), Y(q, 0));
            }
            ink([255, 255, 255], 0.4 * (1 - pulse ** 3), 3 + k * 0.7);
          }
        }
      }

      if (still || s >= 1) {
        ctx.globalAlpha = 1;
        return;
      }

      // The two ends: a soft bead of light on each.
      const breathe = grow >= 1 ? 2 * Math.sin(clock * 5) : 0;
      for (const j of [a, b]) bead(line[((j % n) + n) % n], 12 + breathe, 1 - s);

      // A thread jumps the gap now and then: the ends want to touch.
      if (spark.t < 170 && grow >= 1) {
        const f = 1 - spark.t / 170;
        ctx.beginPath();
        for (let i = 0; i <= 9; i++) {
          const u = i / 9, q = at(gapAt + gap * (u - 0.5));
          const o = Math.sin(spark.seed * 7 + i * 2.4 + spark.t * 0.02) * 3.4 * Math.sin(Math.PI * u);
          if (i) ctx.lineTo(X(q, o), Y(q, o));
          else ctx.moveTo(X(q, o), Y(q, o));
        }
        ink(strands[0], 0.4 * f, 4);
        ink([255, 255, 255], 0.85 * f, 1);
      }
      ctx.globalAlpha = 1;
    };

    /* ----- the loop ----- */

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now));
      last = now;
      clock += dt / 1000;
      const still = reduceMq.matches;

      const arrived = still || grow >= FAR;
      if ((down || owed) && arrived && !closing) {
        closing = true;
        owed = false;
        twang = -1;
      }
      if (closing && !down && shut >= 1 && now - closedAt > HOLD_MS) {
        closing = false;
        twang = 0;
        if (tapped && !focused) over = tapped = false;
      }
      const on = !btn.disabled && (over || focused || down || owed || closing);

      const ms = still ? 200 : on ? (tapped ? TAP_OPEN_MS : OPEN_MS) : LEAVE_MS;
      grow = clamp(grow + ((on ? 1 : -1) * dt) / ms, 0, 1);
      const was = shut;
      shut = clamp(shut + ((closing ? 1 : -1) * dt) / (closing ? SHUT_MS : PART_MS), 0, 1);
      if (shut >= 1 && was < 1) {
        closedAt = now;
        pulse = 0;
      }
      if (pulse < 1) pulse = Math.min(1, pulse + dt / PULSE_MS);
      if (twang >= 0) {
        twang += dt;
        if (twang > TWANG_MS * 6) twang = -1;
      }
      gapAt += (goal - gapAt) * (1 - Math.exp(-dt / FOLLOW_MS));
      spark.t += dt;
      if (spark.t > spark.wait) spark = { t: 0, wait: 620 + ((spark.seed * 377) % 800), seed: spark.seed + 1 };

      draw();
      if (grow > 0 || on) raf = requestAnimationFrame(tick);
      else {
        last = 0;
        shut = 0;
        pulse = 1;
        twang = -1;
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
      size();
      p.x = (x - box.left) / k;
      p.y = (y - box.top) / k;
      aim(grow <= 0);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || btn.disabled) return;
      place(e.clientX, e.clientY);
      over = true;
      tapped = false;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (over && !tapped) place(e.clientX, e.clientY);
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
      if (!closing) owed = true;
    };
    const cancel = () => {
      if (!down && !tapped) return;
      // The finger started a scroll: leave at once.
      down = owed = closing = false;
      if (tapped) over = tapped = false;
    };
    const centre = () => {
      size();
      p.x = btn.offsetWidth / 2;
      p.y = btn.offsetHeight;
      aim(grow <= 0);
    };
    const keydown = (e: KeyboardEvent) => {
      if (btn.disabled || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      pressedAt = performance.now();
      if (!over) centre();
      down = true;
      if (!over) tapped = true;
      wake();
    };
    const click = () => {
      // Clicked by code or a screen reader: play one tap.
      if (btn.disabled || performance.now() - pressedAt < 600) return;
      if (!over) {
        centre();
        tapped = true;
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
      readColors();
      if (raf || grow > 0) wake();
      else size();
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) {
        if (grow > 0 || over || focused) wake();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const vis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (grow > 0 || over || focused) wake();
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
    io.observe(btn);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    mo.observe(btn, { attributes: true, attributeFilter: ["style", "class", "disabled"] });
    mq.addEventListener("change", refresh);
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
      mo.disconnect();
      mq.removeEventListener("change", refresh);
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <button
        ref={button}
        type={type}
        className={className ? `lwb ${className}` : "lwb"}
        style={
          {
            ...(color ? { "--lwb-fill": color } : null),
            ...(textColor ? { "--lwb-text": textColor } : null),
            ...(wireColor ? { "--lwb-wire": wireColor } : null),
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        <canvas ref={canvasRef} className="lwb-wire" width={0} height={0} aria-hidden="true" />
        <span ref={tintRef} className="lwb-tint" aria-hidden="true" />
        <span className="lwb-label">
          <span>{children}</span>
        </span>
      </button>
    </>
  );
});
