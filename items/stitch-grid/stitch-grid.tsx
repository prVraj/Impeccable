"use client";

/**
 * Stitch Grid, from Impeccable.
 *
 * A still background of faint squares drawn with thin dashed lines, like
 * stitches on paper. Two types:
 * - "fade" (the default): the grid is clear at the top and fades away toward
 *   the bottom, for a calm, clean hero.
 * - "full": the grid covers the whole box evenly, a section or the whole screen.
 *
 * It sits behind whatever you put inside it. It is never selectable, never
 * catches a click, and is hidden from screen readers.
 *
 * No packages and no animation: two CSS backgrounds, cut into dashes with a
 * CSS mask. The only script measures the box so the grid sits centred on
 * whole pixels, which keeps every line sharp.
 */

import { useLayoutEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

export type StitchGridType = "fade" | "full";

export type StitchGridProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> & {
  /** "fade" (default): clear at the top, gone by the bottom. "full": even over the whole box. */
  type?: StitchGridType;
  /** Size of one square, in px. Rounded to fit whole dashes, so every square looks the same. */
  size?: number;
  /** Length of one dash, in px. The space between dashes is the same. */
  dash?: number;
  /** Color of the lines, drawn at 12% of it. Any CSS color, including var(--…). Default: the text color. */
  color?: string;
  /** Your content. It sits above the grid and works as normal. */
  children?: ReactNode;
};

/* ---------- tuning (the design: keep as written) ---------- */

const LINE_W = 1; // px: thickness of a line
const LINE_A = 12; // %: how strong a line is (share of its color)
const SIZE = 72; // px: default square
const DASH = 3; // px: default dash, and the space after it
const FADE = "linear-gradient(to bottom, #000 0%, rgb(0 0 0 / 0.55) 35%, rgb(0 0 0 / 0.18) 65%, transparent 90%)"; // the "fade" type: clear at the top, gone near the bottom

const CSS = `
:where(.isg) { position: relative; isolation: isolate; }
.isg-layer { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.isg-layer[data-type="fade"] { -webkit-mask-image: ${FADE}; mask-image: ${FADE}; }
.isg-layer::before, .isg-layer::after { content: ""; position: absolute; inset: 0; background-position: var(--isg-x) var(--isg-y); -webkit-mask-position: var(--isg-x) var(--isg-y); mask-position: var(--isg-x) var(--isg-y); }
.isg-layer::before {
  background-image: linear-gradient(to right, var(--isg-c) ${LINE_W}px, transparent ${LINE_W}px);
  background-size: var(--isg-s) var(--isg-s);
  -webkit-mask-image: repeating-linear-gradient(to bottom, #000 0 var(--isg-d), transparent var(--isg-d) calc(var(--isg-d) * 2));
  mask-image: repeating-linear-gradient(to bottom, #000 0 var(--isg-d), transparent var(--isg-d) calc(var(--isg-d) * 2));
  -webkit-mask-size: var(--isg-s) var(--isg-s); mask-size: var(--isg-s) var(--isg-s);
}
.isg-layer::after {
  background-image: linear-gradient(to bottom, var(--isg-c) ${LINE_W}px, transparent ${LINE_W}px);
  background-size: var(--isg-s) var(--isg-s);
  -webkit-mask-image: repeating-linear-gradient(to right, #000 0 var(--isg-d), transparent var(--isg-d) calc(var(--isg-d) * 2));
  mask-image: repeating-linear-gradient(to right, #000 0 var(--isg-d), transparent var(--isg-d) calc(var(--isg-d) * 2));
  -webkit-mask-size: var(--isg-s) var(--isg-s); mask-size: var(--isg-s) var(--isg-s);
}`;

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

/* ---------- the background ---------- */

export function StitchGrid({ type = "fade", size = SIZE, dash = DASH, color, className, style, children, ...rest }: StitchGridProps) {
  const layerRef = useRef<HTMLDivElement>(null);

  const d = Math.round(num(dash, DASH, 1, 40));
  // A square is always a whole number of dash + space pairs, so a dash starts at every corner.
  const s = Math.max(d * 2, Math.round(num(size, SIZE, 8, 400) / (d * 2)) * d * 2);

  // Centre the grid on whole pixels, so the lines stay sharp and both sides match.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const place = () => {
      const { width, height } = layer.getBoundingClientRect();
      layer.style.setProperty("--isg-x", `${Math.floor(((width % s) + s) / 2) % s}px`);
      layer.style.setProperty("--isg-y", `${Math.floor(((height % s) + s) / 2) % s}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(layer);
    return () => ro.disconnect();
  }, [s]);

  const vars = {
    "--isg-s": `${s}px`,
    "--isg-d": `${d}px`,
    "--isg-c": `color-mix(in srgb, ${color ?? "currentColor"} ${LINE_A}%, transparent)`,
    "--isg-x": "0px",
    "--isg-y": "0px",
  } as CSSProperties;

  return (
    <div className={className ? `isg ${className}` : "isg"} style={style} {...rest}>
      <style>{CSS}</style>
      <div ref={layerRef} className="isg-layer" data-type={type === "full" ? "full" : "fade"} style={vars} aria-hidden="true" />
      {children}
    </div>
  );
}
