"use client";

import { useEffect, useRef } from "react";
import { useLive, useReducedMotion } from "./reveal";

/**
 * Spiral arc: a thin, wide slice of a very big flat ring, woven from spiral strands and drawn on a
 * canvas as a background layer behind the hero. It sits behind the words, never takes up space, and
 * lines itself up with them: the arc's outer edge crowns just above the description, its inner edge
 * runs a little below the buttons, and both ends curve down to the hero's bottom corners.
 * The ends and the cut at the bottom fade into the page with a CSS mask (northfold.css).
 *
 * Two calm, opposite motions: half the strands drift right to left, the other half left to right,
 * slower, so the weave turns over itself. It weaves itself in on load (strands draw from the right
 * end across, a little after each other), then keeps moving only while on screen. With reduced
 * motion it is drawn once, still.
 */

const STRANDS = 48;
const STEP = 5; // px between points along the arc
const WAVE = 2.4; // one wave between the edges per this many band thicknesses
const LEFT = 26; // px per second, strands drifting right to left
const RIGHT = 14; // px per second, strands drifting left to right
const LAYERS = 8; // shade bands, each stroked once
const START = 700; // ms after load, once the hero's words are in
const WEAVE = 2400; // ms for one strand to draw all the way across
const STAGGER = 16; // ms between strands

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** "#4e7a5b" → [78, 122, 91]. */
function rgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function Spiral({ className, top, through }: { className?: string; /** Selector the arc crowns just above. */ top: string; /** Selector whose middle the inner edge runs through. */ through: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useLive(box);
  const still = useReducedMotion();
  /* Kept across pauses so the strands pick up where they stopped. */
  const clock = useRef({ t: 0, born: -1 });

  useEffect(() => {
    const el = canvas.current;
    const wrap = box.current;
    const host = wrap?.parentElement;
    if (!el || !wrap || !host) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const crown = host.querySelector<HTMLElement>(top);
    const mid = host.querySelector<HTMLElement>(through);

    const css = getComputedStyle(wrap);
    const ink = rgb(css.getPropertyValue("--nf-moss-500"), [78, 122, 91]);
    const pale = rgb(css.getPropertyValue("--nf-sky"), [195, 220, 239]);

    let w = 0;
    let h = 0;
    let cy = 0; // the ring's center, far below the box
    let rm = 0; // middle radius
    let half = 0; // half the band's thickness
    let reach = 0; // how far round from the top the arc is visible (radians)
    let k = 0; // wave phase per px along the arc
    const paths: Path2D[] = [];

    /* Measure the words (layout positions, so entrance transforms don't move it) and size the ring
       so its outer edge passes from just above the description down to the bottom corners. */
    const fit = () => {
      w = wrap.offsetWidth;
      h = wrap.offsetHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const outerTop = crown ? crown.offsetTop - 12 : h * 0.55;
      const innerTop = mid ? mid.offsetTop + mid.offsetHeight / 2 : h * 0.8;
      /* 45% thicker than lead-to-buttons (user, 2026-12-09): the extra grows down, past the buttons. */
      const thick = Math.max(64, (innerTop - outerTop) * 1.45);
      const sag = Math.max(thick + 24, h - outerTop);
      const chord = Math.max(w * 0.5, 560); // narrow screens: the ends run past the sides, so it stays a flat arc
      const ro = (chord * chord + sag * sag) / (2 * sag);
      cy = outerTop + ro;
      half = thick / 2;
      rm = ro - half;
      reach = Math.acos(Math.max(-1, Math.min(1, (cy - h) / ro))) + 0.02;
      k = (Math.PI * 2) / (WAVE * thick);
    };

    const draw = (t: number, weave: number) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < LAYERS; i++) paths[i] = new Path2D();
      const cx = w / 2;
      const len = rm * reach * 2; // arc length shown, px
      const steps = Math.ceil(len / STEP);
      for (let s = 0; s < STRANDS; s++) {
        const grow = weave >= 1 ? 1 : easeOut((weave * (WEAVE + STAGGER * STRANDS) - s * STAGGER) / WEAVE);
        const n = Math.floor(steps * grow);
        if (n < 1) continue;
        const left = s % 2 === 0;
        const shift = left ? -LEFT * t : RIGHT * t; // where the pattern has drifted to, px
        const off = (s / STRANDS) * Math.PI * 2;
        let px = 0;
        let py = 0;
        let pz = 0;
        for (let i = 0; i <= n; i++) {
          const along = len / 2 - (i / steps) * len; // from the right end, leftwards
          const a = along / rm; // angle from the top
          const v = off + k * (along - shift) * (left ? 1 : -1);
          const r = rm + half * Math.cos(v);
          const x = cx + r * Math.sin(a);
          const y = cy - r * Math.cos(a);
          const z = Math.sin(v); // which way the strand leans: shades it, for a woven look
          if (i > 0 && (py < h || y < h)) {
            const band = Math.min(LAYERS - 1, Math.floor(((pz + z) / 4 + 0.5) * LAYERS));
            paths[band].moveTo(px, py);
            paths[band].lineTo(x, y);
          }
          px = x;
          py = y;
          pz = z;
        }
      }
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      for (let i = 0; i < LAYERS; i++) {
        const d = i / (LAYERS - 1);
        const m = 0.3 + 0.45 * d; // kept light: a background, never the thing you look at
        const c = pale.map((p, j) => Math.round(p + (ink[j] - p) * m));
        ctx.strokeStyle = `rgb(${c[0]} ${c[1]} ${c[2]} / ${(0.115 + 0.23 * d).toFixed(3)})`;
        ctx.stroke(paths[i]);
      }
    };

    fit();
    const ro = new ResizeObserver(() => {
      fit();
      if (still || !live) draw(clock.current.t, 1);
    });
    ro.observe(wrap);
    if (crown) ro.observe(crown);

    if (still) {
      draw(0, 1);
      return () => ro.disconnect();
    }
    if (!live) {
      /* Off screen: show where it is (or nothing yet, before it has woven in). */
      if (clock.current.born >= 0) draw(clock.current.t, 1);
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = performance.now();
    if (clock.current.born < 0) clock.current.born = last + START;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const age = now - clock.current.born;
      if (age >= 0) {
        clock.current.t += dt;
        draw(clock.current.t, age / (WEAVE + STAGGER * STRANDS));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [live, still, top, through]);

  return (
    <div ref={box} className={className ? `nf-spiral ${className}` : "nf-spiral"} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
