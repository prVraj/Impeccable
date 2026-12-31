"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Ember's click pop: four short lines wriggle out from the pointer tip, straighten, then shrink to dots,
 * in 0.4 seconds. Mouse and pen only, never on touch or with reduced motion. It wraps the page, so the
 * site's own click lines stay away (data-click-pop). Each pop is one small drawing that never catches
 * the pointer and removes itself.
 */
const SCALE = 0.65;
const MS = 400;
const ANGLES = [-90, -42, 5, 51]; // degrees from straight up
const TURN = 0.42; // the share of the time spent flying out; the rest is shrinking
const COLOR = "rgb(255 158 133 / 0.6)"; // ember-300 at 60%, a plain value: the drawing sits outside .lp
const SVG = "http://www.w3.org/2000/svg";

/** A CSS cubic-bezier, solved by halving. */
const curve = (ax: number, ay: number, bx: number, by: number) => (x: number) => {
  const at = (p: number, q: number, u: number) => 3 * p * u * (1 - u) ** 2 + 3 * q * u * u * (1 - u) + u ** 3;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (at(ax, bx, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(ay, by, (lo + hi) / 2);
};
const fly = curve(0.2, 0.7, 0.3, 1);
const settle = curve(0.45, 0, 0.55, 1);

/** One line at time t (0 to 1), drawn straight up from the pointer; its group turns it to its angle. */
function line(t: number, seed: number) {
  const out = t < TURN;
  const k = out ? fly(t / TURN) : settle((t - TURN) / (1 - TURN));
  const far = out ? 14 + 42 * k : 56;
  const near = out ? far - 6 - 14 * k : 36 + 20 * k;
  const long = far - near;
  const swing = t < 0.48 ? 2.6 * Math.sin((Math.PI * t) / 0.48) * Math.min(1, long / 14) : 0;
  if (!swing || long < 3.5) {
    // The round ends add 0.875 on each side, so the line gives that back.
    const from = Math.min(near + 0.875, (near + far) / 2);
    return `M0 ${-from}V${-Math.max(far - 0.875, from)}`;
  }
  const points = Array.from({ length: 15 }, (_, i) => {
    const along = (long * i) / 14;
    return `${(swing * Math.sin((Math.PI * 2 * along) / 17 + seed - t * 18)).toFixed(2)} ${(-near - along).toFixed(2)}`;
  });
  return `M${points.join("L")}`;
}

function pop(x: number, y: number) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:2147483647`;
  const lines = ANGLES.map((angle) => {
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("transform", `scale(${SCALE}) rotate(${angle})`);
    p.setAttribute("style", `fill:none;stroke:${COLOR};stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round`);
    svg.append(p);
    return p;
  });
  const start = performance.now();
  const draw = (now: number) => {
    const t = Math.max(0, (now - start) / MS);
    if (t >= 1) return svg.remove();
    svg.style.opacity = String(Math.min(1, (1 - t) / 0.2));
    lines.forEach((p, i) => p.setAttribute("d", line(t, i * 1.9)));
    requestAnimationFrame(draw);
  };
  draw(start);
  document.body.append(svg);
}

export function EmberPop({ className, children }: { className?: string; children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === "touch") return;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) pop(e.clientX, e.clientY);
    };
    el.addEventListener("pointerdown", down, { capture: true, passive: true });
    return () => el.removeEventListener("pointerdown", down, { capture: true });
  }, []);
  return (
    <div ref={page} data-click-pop="" className={className}>
      {children}
    </div>
  );
}
