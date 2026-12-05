"use client";

/**
 * Frost button, from Impeccable.
 *
 * A dark button with ice on two of its corners, top right and bottom left:
 * a soft frosted haze, a fine web of frost needles packed into the corner,
 * feathered frost hanging off the two edges, a dust of specks, and thin
 * cracks that fan out from the corner. The button's edge lights up toward
 * those two corners and fades out along the sides, so the frost has depth.
 * The ice is alive: it breathes slowly, a few specks glint, and every few
 * seconds one corner creaks and its cracks creep in a few px.
 *
 * Press it and the cracks spread further into the button, slowly at first
 * glance and landing softly, the corner nearest your finger the most. They
 * stay while you hold, then pull back to where they were, fast, when you let
 * go. A quick tap still shows the whole crack, rests a moment, then lets go.
 *
 * The ice never leaves the button: it is drawn on one canvas inside the
 * button's face, clipped to its rounded shape, so it shrinks with the press
 * and never touches the page around it.
 *
 * No packages. Holding Enter or Space works like a press, from the middle.
 * With reduced motion nothing grows: the cracked ice softly fades in and out
 * in place, and the ice at rest stays still.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

export type FrostButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** The fill. Any CSS color, including var(--…). Default: near black. */
  color?: string;
  /** The label color. Default: soft white. */
  textColor?: string;
  /** The color of the ice: haze, specks and cracks. Default: a cold white. */
  frostColor?: string;
};

/* ---------- tuning (the design: keep as written) ---------- */

const REACH = 30; // px the ice reaches in from its corner at rest
const REACH_CRACKED = 56; // px it reaches at most while pressed
const MAX_SHARE = 0.34; // on small buttons it never reaches past this share of the width
const CRACKS = 5; // main cracks fanning out of each corner
const NEEDLES = 95; // short frost needles crossing in the corner, per corner
const FEATHER_GAP = [2.6, 5.2]; // px between the frost feathers hanging off each edge
const FEATHER_REACH = 1.45; // feathers run along the edges this many times the ice's reach
const SPECKS = 520; // frost specks per corner
const SPECK_REACH = 1.6; // the dust of specks drifts this many times the ice's reach
const RIM_REACH = 2; // at rest the lit edge fades out this many times the ice's reach from the corner,
const RIM_GROW = 0.6; // and reaches this many px further for every px the ice grows
const RIM_ALPHA = 0.62; // how bright the edge is right at the corner
const CRACK_IN_MS = 780; // a press spreads the cracks over this long, landing softly,
const CRACK_HOLD_MS = 240; // a quick tap rests the spread cracks this long,
const CRACK_OUT_MS = 300; // then they pull back this fast (out about a third of in)
const FAR_SHARE = 0.68; // the corner nearest the press spreads fully, the far one this much
const BREATHE = 0.05; // the ice at rest slowly grows and shrinks this much,
const BREATHE_MS = 5600; // once every this long
const CREAK_GAP_MS = [4200, 8400]; // each corner creaks every so often (a random wait in this range),
const CREAK_PX = 5; // its cracks creeping in about this far,
const CREAK_IN_MS = 620; // softly,
const CREAK_OUT_MS = 1400; // then easing back
const HOVER_PX = 4; // a real pointer resting on it draws the ice in this far
const HOVER_IN_MS = 620;
const HOVER_OUT_MS = 220;
const GLINT_SPEED = 0.05; // px/ms of crack growth that lights the crack tips fully
const CALM_IN_MS = 280; // reduced motion: the cracked ice fades in this long

/** Styles that can't be inline: the face, its edge, the ice layer, focus, hover, press, disabled and reduced motion. */
const CSS = `
.fzb { --fzb-f: var(--fzb-fill, rgb(17 18 21)); --fzb-t: var(--fzb-text, rgb(242 245 250)); --fzb-r: 14px; position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 0; max-width: 100%; height: 48px; padding: 0 26px; border: 0; border-radius: var(--fzb-r); background: none; color: var(--fzb-t); font: inherit; font-size: 16px; line-height: 24px; font-weight: 500; letter-spacing: .01em; cursor: pointer; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.fzb-face { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: var(--fzb-r); background: linear-gradient(180deg, color-mix(in srgb, var(--fzb-f), white 5%), var(--fzb-f)); box-shadow: 0 1px 2px rgb(0 0 0 / .18), 0 6px 16px -6px rgb(0 0 0 / .4); pointer-events: none; transform: translateZ(0); }
.fzb-face::before, .fzb-face::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
.fzb-face::before { z-index: 1; background: white; opacity: 0; transition: opacity .16s cubic-bezier(.4,0,1,1); }
.fzb-face::after { z-index: 2; box-shadow: inset 0 0 0 1px color-mix(in srgb, white 6%, transparent), inset 0 1px 0 color-mix(in srgb, white 9%, transparent); }
.fzb-ice { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
.fzb-face, .fzb-label { transition: scale .18s cubic-bezier(.23,1,.32,1); }
.fzb-label { position: relative; z-index: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (hover: hover) and (pointer: fine) {
  .fzb:hover:not(:disabled) .fzb-face::before { opacity: .035; transition: opacity .5s cubic-bezier(.22,1,.36,1); }
}
/* A press shrinks the whole face with its ice, so the ice never pokes out of the button. */
.fzb:active:not(:disabled) :is(.fzb-face, .fzb-label) { scale: .97; }
.fzb:focus-visible { outline: 2px solid color-mix(in srgb, var(--foreground, var(--fg, #111)) 55%, transparent); outline-offset: 2px; }
.fzb:disabled { opacity: .5; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  .fzb-face, .fzb-label { transition: none; }
  .fzb:active:not(:disabled) :is(.fzb-face, .fzb-label) { scale: 1; }
}`;

/* ---------- the ice ---------- */

/** One straight piece of a crack, and how far along the crack (from the corner) it starts and ends. */
type Seg = { x1: number; y1: number; x2: number; y2: number; d1: number; d2: number; w: number; a: number; main: boolean };
/** One fleck of frost: a dot or a tiny scratch, how far it is from the corner, and how it glints. */
type Speck = { x: number; y: number; d: number; s: number; a: number; scratch: number; ang: number; tw: number; ph: number };
/** A value that eases from one number to another over time. */
type Tween = { from: number; to: number; start: number; dur: number; ease: (x: number) => number };
type Corner = {
  cx: number;
  cy: number;
  segs: Seg[];
  needles: Seg[]; // crossing frost needles and edge feathers: whole lines that show once the ice reaches them
  specks: Speck[];
  phase: number;
  press: Tween; // 0 at rest, up to 1 while pressed
  creak: Tween; // px of creep
  creakBack: number; // when the creak eases back
  nextCreak: number;
  last: number; // reach on the last frame, to light the crack tips while they grow
  lastAt: number;
  glint: number;
};
type Ice = { w: number; h: number; r: number; rest: number; max: number; corners: Corner[] };

/** A small seeded random, so the same button size always gets the same ice. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const tween = (v = 0): Tween => ({ from: v, to: v, start: 0, dur: 0, ease: (x) => x });
const valueOf = (t: Tween, now: number) => t.from + (t.to - t.from) * t.ease(t.dur ? clamp01((now - t.start) / t.dur) : 1);
const moving = (t: Tween, now: number) => now < t.start + t.dur;
function retarget(t: Tween, to: number, now: number, dur: number, ease: (x: number) => number) {
  t.from = valueOf(t, now);
  t.to = to;
  t.start = now;
  t.dur = dur;
  t.ease = ease;
}

/** A CSS cubic-bezier() easing curve, solved for x, so the canvas moves on the same curves as the CSS. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const dx = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(dx) < 1e-5 || !d) break;
      t -= dx / d;
    }
    t = clamp01(t);
    return ((ay * t + by) * t + cy) * t;
  };
}

const spread = bezier(0.32, 0.42, 0.14, 1); // the cracks spreading: eases off, travels, then a long soft landing
const settle = bezier(0.45, 0, 0.55, 1); // a creak and the hover: gentle both ways
const go = bezier(0.4, 0, 0.9, 0.6); // pulling back: starts gently, then speeds away

/**
 * Lays out the ice once for this button size: two corners (top right, bottom left), each with a web of short frost
 * needles crossing in the corner, feathers of frost hanging off its two edges, a few main cracks fanning out across
 * its quarter (branching now and then) and a few hundred specks of frost drifting out from the corner. Every piece
 * knows how far it is from the corner, so the ice can grow in and out.
 */
function makeIce(w: number, h: number, radius: number): Ice {
  const rand = random(w * 131 + h * 7 + 1207);
  const r = Math.max(0, Math.min(radius, w / 2, h / 2)); // a pill's 999px radius is really half its height
  const max = Math.min(REACH_CRACKED, w * MAX_SHARE);
  const rest = max * (REACH / REACH_CRACKED);

  const corner = (ex: number, ey: number, sx: number, sy: number): Corner => {
    // The ice grows from the middle of the corner's curve, not the box corner the curve cuts off,
    // so it still shows on a pill. The feathers hang off the real edges (ex, ey).
    const cut = r * (1 - Math.SQRT1_2);
    const cx = ex + sx * cut;
    const cy = ey + sy * cut;
    // A direction inward from this corner: 0 runs along the top or bottom edge, PI/2 along the side.
    const dir = (a: number): [number, number] => [sx * Math.cos(a), sy * Math.sin(a)];
    const segs: Seg[] = [];
    const walk = (x: number, y: number, ang: number, d: number, limit: number, level: number, w0: number, a0: number) => {
      const aim = ang;
      while (d < limit) {
        // Mostly straight runs with a sharp kink now and then, the way glass and ice fracture.
        const step = 3 + rand() * 5;
        ang += (rand() < 0.3 ? (rand() - 0.5) * 1.0 : (rand() - 0.5) * 0.12) + (aim - ang) * 0.12;
        ang = Math.min(Math.PI / 2 + 0.08, Math.max(-0.08, ang));
        const [ux, uy] = dir(ang);
        const nx = x + ux * step;
        const ny = y + uy * step;
        segs.push({ x1: x, y1: y, x2: nx, y2: ny, d1: d, d2: d + step, w: w0, a: a0, main: level === 0 });
        x = nx;
        y = ny;
        d += step;
        if (level < 2 && rand() < 0.2) {
          const side = rand() < 0.5 ? -1 : 1;
          const end = d + (limit - d) * (0.3 + rand() * 0.5);
          walk(x, y, ang + side * (0.6 + rand() * 0.6), d, end, level + 1, w0 * 0.8, a0 * 0.75);
        }
      }
    };
    for (let i = 0; i < CRACKS; i++) {
      const a = ((i + 0.5 + (rand() - 0.5) * 0.8) / CRACKS) * (Math.PI / 2);
      const s0 = rand() * 6;
      const [ux, uy] = dir(a);
      walk(cx + ux * s0, cy + uy * s0, a, s0, max * (0.72 + rand() * 0.34), 0, 0.45 + rand() * 0.15, 0.22 + rand() * 0.18);
    }

    // The frost web: short straight needles crossing each other, packed tight into the corner.
    const needles: Seg[] = [];
    const line = (x: number, y: number, ang: number, len: number, d: number, w0: number, a0: number) => {
      const dx = (Math.cos(ang) * len) / 2;
      const dy = (Math.sin(ang) * len) / 2;
      needles.push({ x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, d1: d, d2: d, w: w0, a: a0, main: false });
    };
    for (let i = 0; i < NEEDLES; i++) {
      const d = max * 0.66 * Math.pow(rand(), 1.6);
      const [ux, uy] = dir(rand() * (Math.PI / 2));
      const near = 1 - d / max;
      line(cx + ux * d, cy + uy * d, rand() * Math.PI, 2.5 + rand() * 7 * (0.5 + near), d, 0.4 + rand() * 0.15, 0.14 + rand() * 0.3 * near);
    }

    // Feathers: frost needles hanging in off the two edges, longest near the corner, each with a barb or two.
    // A feather far along the edge only shows once the ice has reached far enough (its distance / FEATHER_REACH).
    const edge = (along: [number, number], inward: [number, number], limit: number) => {
      for (let e = r * 0.7 + rand() * 2; e < limit; e += FEATHER_GAP[0] + rand() * (FEATHER_GAP[1] - FEATHER_GAP[0])) {
        const k = e / limit;
        const len = (2.2 + rand() * 6.5) * (1 - 0.55 * k);
        const ang = Math.atan2(inward[1], inward[0]) + (rand() - 0.5) * 0.7;
        // Rounded corner: the edge starts after the curve, so feathers there sit just inside the arc.
        const x0 = ex + along[0] * e + inward[0] * 0.6;
        const y0 = ey + along[1] * e + inward[1] * 0.6;
        const x1 = x0 + Math.cos(ang) * len;
        const y1 = y0 + Math.sin(ang) * len;
        const d = e / FEATHER_REACH;
        const a0 = 0.16 + rand() * 0.26;
        needles.push({ x1: x0, y1: y0, x2: x1, y2: y1, d1: d, d2: d, w: 0.45, a: a0, main: false });
        for (let j = 0, n = rand() < 0.55 ? 2 : 1; j < n && len > 3.5; j++) {
          const t = 0.35 + rand() * 0.4;
          const side = j ? -1 : rand() < 0.5 ? -1 : 1;
          const bl = len * (0.25 + rand() * 0.2);
          const ba = ang + side * (0.55 + rand() * 0.3);
          const bx = x0 + (x1 - x0) * t;
          const by = y0 + (y1 - y0) * t;
          needles.push({ x1: bx, y1: by, x2: bx + Math.cos(ba) * bl, y2: by + Math.sin(ba) * bl, d1: d, d2: d, w: 0.4, a: a0 * 0.8, main: false });
        }
      }
    };
    edge([sx, 0], [0, sy], Math.min(max * FEATHER_REACH, w * 0.42)); // along the top or bottom edge
    edge([0, sy], [sx, 0], h - r); // along the side, never past the next corner's curve

    const specks: Speck[] = [];
    for (let i = 0; i < SPECKS; i++) {
      // Packed near the corner, and a little more along its two edges, then thinning out into a fine dust.
      const d = max * 1.04 * Math.pow(rand(), 1.6);
      const far = d * SPECK_REACH;
      const hug = rand();
      const a = hug < 0.22 ? rand() * 0.22 : hug < 0.44 ? Math.PI / 2 - rand() * 0.22 : rand() * (Math.PI / 2);
      const [ux, uy] = dir(a);
      const big = rand() < 0.05;
      specks.push({
        x: cx + ux * far,
        y: cy + uy * far,
        d,
        s: big ? 0.9 + rand() * 0.6 : 0.35 + rand() * 0.45,
        a: 0.1 + rand() * 0.42,
        scratch: rand() < 0.16 ? 1.2 + rand() * 2.4 : 0,
        ang: rand() * Math.PI,
        tw: rand() < 0.22 ? 0.0006 + rand() * 0.0012 : 0,
        ph: rand() * Math.PI * 2,
      });
    }
    return {
      cx,
      cy,
      segs,
      needles,
      specks,
      phase: rand() * Math.PI * 2,
      press: tween(),
      creak: tween(),
      creakBack: Infinity,
      nextCreak: 0,
      last: rest,
      lastAt: 0,
      glint: 0,
    };
  };

  return { w, h, r, rest, max, corners: [corner(w, 0, -1, 1), corner(0, h, 1, -1)] };
}

/** Reads any CSS color (including var(--…)) as "r, g, b", so it can be drawn at any strength. */
function readRgb(host: HTMLElement, color: string) {
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  host.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  const m = value.match(/[\d.]+/g);
  return m && m.length >= 3 ? `${m[0]}, ${m[1]}, ${m[2]}` : "226, 236, 255";
}

/** The button's rounded outline, half a px in, so a 1px line along it sits right on the edge. */
function outline(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  const i = 0.5;
  const k = Math.max(0, Math.min(r - i, w / 2 - i, h / 2 - i));
  ctx.beginPath();
  ctx.moveTo(i + k, i);
  ctx.arcTo(w - i, i, w - i, h - i, k);
  ctx.arcTo(w - i, h - i, i, h - i, k);
  ctx.arcTo(i, h - i, i, i, k);
  ctx.arcTo(i, i, w - i, i, k);
  ctx.closePath();
}

/**
 * Draws one corner's ice reaching `reach` px in, at strength `mul`. Pieces fade out toward the edge of the ice,
 * so it has no hard rim, and crack tips light up while they are growing (`glint`). The button's edge is lit
 * brightest at the corner and fades out along both sides, reaching further as the ice grows.
 */
function drawCorner(ctx: CanvasRenderingContext2D, b: Ice, c: Corner, reach: number, mul: number, glint: number, now: number, still: boolean, rgb: string) {
  if (mul <= 0.001 || reach <= 0.5) return;
  const col = (a: number) => `rgba(${rgb}, ${clamp01(a).toFixed(3)})`;

  // The frosted haze: a soft cold bloom in the corner.
  const hr = reach * 1.6;
  const haze = ctx.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, hr);
  haze.addColorStop(0, col(0.13 * mul));
  haze.addColorStop(0.4, col(0.05 * mul));
  haze.addColorStop(1, col(0));
  ctx.fillStyle = haze;
  ctx.fillRect(c.cx - hr, c.cy - hr, hr * 2, hr * 2);

  // The lit edge: bright on the corner's curve, fading in from the sides. A soft inner glow under a crisp line.
  const rr = b.rest * RIM_REACH + Math.max(0, reach - b.rest) * RIM_GROW;
  const rim = ctx.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, rr);
  rim.addColorStop(0, col(RIM_ALPHA * mul));
  rim.addColorStop(0.25, col(RIM_ALPHA * 0.55 * mul));
  rim.addColorStop(0.55, col(RIM_ALPHA * 0.16 * mul));
  rim.addColorStop(1, col(0));
  ctx.strokeStyle = rim;
  outline(ctx, b.w, b.h, b.r);
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Specks: brightest near the corner, thinning out toward the edge of the ice. A few glint slowly.
  ctx.fillStyle = col(1);
  ctx.strokeStyle = col(1);
  ctx.lineWidth = 0.5;
  const soft = reach * 0.5;
  for (const s of c.specks) {
    if (s.d >= reach) continue;
    const f = Math.pow(clamp01((reach - s.d) / soft), 1.3);
    const tw = s.tw && !still ? 0.5 + 0.5 * Math.sin(now * s.tw + s.ph) : 1;
    const a = s.a * f * tw * mul;
    if (a < 0.01) continue;
    ctx.globalAlpha = a;
    if (s.scratch) {
      const dx = (Math.cos(s.ang) * s.scratch) / 2;
      const dy = (Math.sin(s.ang) * s.scratch) / 2;
      ctx.beginPath();
      ctx.moveTo(s.x - dx, s.y - dy);
      ctx.lineTo(s.x + dx, s.y + dy);
      ctx.stroke();
    } else {
      ctx.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
    }
  }

  // Frost needles and edge feathers: each shows whole once the ice reaches it, fading in toward the ice's edge.
  ctx.strokeStyle = col(1);
  const nsoft = reach * 0.45;
  for (const n of c.needles) {
    if (n.d1 >= reach) continue;
    const a = n.a * Math.pow(clamp01((reach - n.d1) / nsoft), 1.2) * mul;
    if (a < 0.01) continue;
    ctx.globalAlpha = a;
    ctx.lineWidth = n.w;
    ctx.beginPath();
    ctx.moveTo(n.x1, n.y1);
    ctx.lineTo(n.x2, n.y2);
    ctx.stroke();
  }

  // Cracks: drawn out to the reach, fading toward their tips. Main cracks carry a faint wider glow.
  for (const g of c.segs) {
    if (g.d1 >= reach) continue;
    const t = g.d2 > reach ? (reach - g.d1) / (g.d2 - g.d1) : 1;
    const x2 = g.x1 + (g.x2 - g.x1) * t;
    const y2 = g.y1 + (g.y2 - g.y1) * t;
    const left = reach - g.d1; // px from this piece to the tip of the ice
    let a = g.a * Math.pow(clamp01(left / reach), 0.65) * mul;
    if (glint > 0.01 && left < 9) a += glint * (1 - left / 9) * 0.7 * mul;
    if (a < 0.01) continue;
    ctx.beginPath();
    ctx.moveTo(g.x1, g.y1);
    ctx.lineTo(x2, y2);
    if (g.main) {
      ctx.globalAlpha = a * 0.1;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = Math.min(1, a);
    ctx.lineWidth = g.w;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

const DEFAULT_FROST = "rgb(226 236 255)";

export const FrostButton = forwardRef<HTMLButtonElement, FrostButtonProps>(function FrostButton(
  { color, textColor, frostColor, onClick, onPointerDown, onPointerEnter, onPointerLeave, onKeyDown, onKeyUp, onBlur, className, style, children, type = "button", ...rest },
  forwarded,
) {
  const button = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ice = useRef<Ice | null>(null);
  const rgb = useRef("226, 236, 255");
  const frame = useRef(0);
  const seen = useRef(true); // on screen and the tab is showing
  const calm = useRef(false); // reduced motion
  const hover = useRef<Tween>(tween());
  const calmFade = useRef<Tween>(tween()); // reduced motion: how much of the cracked ice shows, 0 to 1
  /** The press right now: when it started and when it lets go (Infinity while held). */
  const press = useRef<{ start: number; release: number; out: boolean } | null>(null);
  const frostRef = useRef(frostColor);
  useImperativeHandle(forwarded, () => button.current as HTMLButtonElement);

  /** Reads the ice color again (it can be a CSS variable that changes with the theme). */
  const readColor = useCallback(() => {
    const el = button.current;
    if (el) rgb.current = readRgb(el, frostRef.current || DEFAULT_FROST);
  }, []);

  useEffect(() => {
    frostRef.current = frostColor;
    readColor();
  }, [frostColor, readColor]);

  const draw = useCallback((now: number) => {
    const cv = canvas.current;
    const b = ice.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !b || !ctx) return;
    const dpr = cv.width / b.w;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    const still = calm.current;
    const p = press.current;

    // A held press lets go once it is released and the cracks have fully spread (plus a short rest).
    if (p && !p.out && now >= p.release) {
      p.out = true;
      if (still) retarget(calmFade.current, 0, now, CRACK_OUT_MS, go);
      for (const c of b.corners) retarget(c.press, 0, now, CRACK_OUT_MS, go);
    }

    if (still) {
      // Reduced motion: nothing grows. The ice at rest fades over to the cracked ice and back, in place.
      const k = valueOf(calmFade.current, now);
      for (const c of b.corners) {
        drawCorner(ctx, b, c, b.rest, 1 - k, 0, now, true, rgb.current);
        drawCorner(ctx, b, c, b.max, k, 0, now, true, rgb.current);
      }
      return;
    }

    const h = valueOf(hover.current, now);
    for (const c of b.corners) {
      // A creak now and then, never during a press.
      if (!p && now >= c.nextCreak) {
        if (c.nextCreak) {
          retarget(c.creak, CREAK_PX * (0.6 + Math.random() * 0.4), now, CREAK_IN_MS, settle);
          c.creakBack = now + CREAK_IN_MS + 160;
        }
        c.nextCreak = now + CREAK_GAP_MS[0] + Math.random() * (CREAK_GAP_MS[1] - CREAK_GAP_MS[0]);
      }
      if (now >= c.creakBack) {
        retarget(c.creak, 0, now, CREAK_OUT_MS, settle);
        c.creakBack = Infinity;
      }
      const breathe = 1 + BREATHE * Math.sin((now / BREATHE_MS) * Math.PI * 2 + c.phase);
      const reach = b.rest * breathe + valueOf(c.creak, now) + h * HOVER_PX + valueOf(c.press, now) * (b.max - b.rest);
      // The crack tips light up while the ice is growing, and dim as it lands.
      const dt = Math.max(1, now - (c.lastAt || now - 16));
      const speed = Math.max(0, reach - c.last) / dt;
      c.glint += (clamp01(speed / GLINT_SPEED) - c.glint) * Math.min(1, dt / 90);
      c.last = reach;
      c.lastAt = now;
      drawCorner(ctx, b, c, reach, 1, c.glint, now, false, rgb.current);
    }
  }, []);

  /** Runs the drawing while there is something to show: the living ice on screen, or a press or fade still moving. */
  const tick = useCallback(
    (now: number) => {
      frame.current = 0;
      draw(now);
      const el = button.current;
      const b = ice.current;
      const p = press.current;
      const busy =
        !!p && (!p.out || (b?.corners.some((c) => moving(c.press, now)) ?? false) || moving(calmFade.current, now));
      if (p && p.out && !busy) press.current = null;
      const alive = seen.current && !calm.current && !!el && !el.disabled;
      if (alive || busy || moving(hover.current, now)) frame.current = requestAnimationFrame(tick);
    },
    [draw],
  );

  const wake = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(tick);
  }, [tick]);

  /** Sizes the canvas to the button (offsetWidth, so it stays sharp inside scaled previews) and lays out its ice. */
  const fit = useCallback(() => {
    const el = button.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    // The corner radius, read from the face, so a custom radius gets a matching lit edge.
    const r = parseFloat(getComputedStyle(cv.parentElement || el).borderTopRightRadius) || 0;
    if (!ice.current || ice.current.w !== w || ice.current.h !== h || ice.current.r !== Math.min(r, w / 2, h / 2)) ice.current = makeIce(w, h, r);
    draw(performance.now());
    wake();
  }, [draw, wake]);

  useEffect(() => {
    const el = button.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    calm.current = motion.matches;
    readColor();
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    // Only alive while it can be seen: off screen or in a hidden tab, the drawing stops.
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      seen.current = onScreen && !document.hidden;
      if (seen.current) wake();
    });
    io.observe(el);
    const onVisible = () => {
      seen.current = onScreen && !document.hidden;
      if (seen.current) wake();
    };
    document.addEventListener("visibilitychange", onVisible);
    const onMotion = () => {
      calm.current = motion.matches;
      draw(performance.now());
      wake();
    };
    motion.addEventListener("change", onMotion);
    // A theme switch can change a var(--…) ice color: read it again.
    const mo = new MutationObserver(() => {
      readColor();
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    return () => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      motion.removeEventListener("change", onMotion);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      press.current = null;
      stopListening.current?.();
    };
  }, [fit, draw, wake, readColor]);

  const stopListening = useRef<(() => void) | null>(null);
  const heldKey = useRef("");
  const releasedAt = useRef(-Infinity);

  /** Spreads the cracks from (x, y) in button px; the nearest corner spreads most. Held presses wait for release. */
  const start = (x: number, y: number, hold: boolean) => {
    const b = ice.current;
    if (!b) return;
    readColor();
    const now = performance.now();
    const ready = now + (calm.current ? CALM_IN_MS : CRACK_IN_MS) + CRACK_HOLD_MS;
    press.current = { start: now, release: hold ? Infinity : ready, out: false };
    if (calm.current) {
      retarget(calmFade.current, 1, now, CALM_IN_MS, spread);
    } else {
      const [a, c] = b.corners;
      const da = Math.hypot(x - a.cx, y - a.cy);
      const dc = Math.hypot(x - c.cx, y - c.cy);
      const share = (d: number) => Math.min(1, Math.max(FAR_SHARE, FAR_SHARE + (1 - FAR_SHARE) * 2 * (1 - d / (da + dc || 1))));
      retarget(a.press, share(da), now, CRACK_IN_MS, spread);
      retarget(c.press, share(dc), now, CRACK_IN_MS, spread);
    }
    wake();
  };

  /** Lets go: the cracks pull back at once, or, after a quick tap, once they have fully spread. */
  const release = () => {
    stopListening.current?.();
    stopListening.current = null;
    heldKey.current = "";
    const p = press.current;
    const now = performance.now();
    releasedAt.current = now;
    if (!p || p.release !== Infinity) return;
    p.release = Math.max(now, p.start + (calm.current ? CALM_IN_MS : CRACK_IN_MS) + CRACK_HOLD_MS);
    wake();
  };

  /** Where a pointer event lands on the button, in button px (works inside scaled previews too). */
  const spot = (clientX: number, clientY: number): [number, number] => {
    const el = button.current as HTMLButtonElement;
    const rect = el.getBoundingClientRect();
    const sx = rect.width ? el.offsetWidth / rect.width : 1;
    const sy = rect.height ? el.offsetHeight / rect.height : 1;
    return [(clientX - rect.left) * sx, (clientY - rect.top) * sy];
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    const el = button.current;
    if (event.defaultPrevented || !el || el.disabled || event.button !== 0) return;
    release();
    const [x, y] = spot(event.clientX, event.clientY);
    start(x, y, true);
    // Listen on the window, so letting go anywhere (or the browser taking over for a scroll) still releases it.
    const up = () => release();
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    stopListening.current = () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  };

  // Only a real pointer resting on it draws the ice in a touch; phones never get a hover.
  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerEnter?.(event);
    if (event.pointerType !== "mouse" || button.current?.disabled || calm.current) return;
    retarget(hover.current, 1, performance.now(), HOVER_IN_MS, settle);
    wake();
  };
  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(event);
    retarget(hover.current, 0, performance.now(), HOVER_OUT_MS, go);
    wake();
  };

  // Keyboard: Enter or Space held down works the same, from the middle of the button.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    const el = button.current;
    if (event.defaultPrevented || !el || el.disabled || event.repeat || heldKey.current) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    heldKey.current = event.key;
    start(el.offsetWidth / 2, el.offsetHeight / 2, true);
  };
  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyUp?.(event);
    if (heldKey.current && event.key === heldKey.current) release();
  };
  const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
    onBlur?.(event);
    if (heldKey.current) release();
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const el = button.current;
    // A click with no press before it (one made from code) still cracks the ice, then lets it go by itself.
    const pressed = stopListening.current || heldKey.current || performance.now() - releasedAt.current < 300;
    if (el && !pressed) {
      const fromKeys = event.detail === 0 || (event.clientX === 0 && event.clientY === 0);
      const [x, y] = fromKeys ? [el.offsetWidth / 2, el.offsetHeight / 2] : spot(event.clientX, event.clientY);
      start(x, y, false);
    }
    onClick?.(event);
  };

  const vars = {
    ...(color ? { "--fzb-fill": color } : null),
    ...(textColor ? { "--fzb-text": textColor } : null),
    ...style,
  } as CSSProperties;

  return (
    <>
      <style>{CSS}</style>
      <button
        ref={button}
        type={type}
        className={className ? `fzb ${className}` : "fzb"}
        style={vars}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={handleBlur}
        {...rest}
      >
        <span className="fzb-face" aria-hidden="true">
          <canvas ref={canvas} className="fzb-ice" />
        </span>
        <span className="fzb-label">{children}</span>
      </button>
    </>
  );
});
