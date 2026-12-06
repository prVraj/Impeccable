"use client";

/**
 * Northfold's mesh: soft color clouds that melt into each other on a cream base, with a fine grain
 * and, where asked, patches of thin diagonal hatching. Written for this page.
 *
 * - Four big clouds (radial gradients, 60 to 90% of the box), each drifting on its own slow loop
 *   (40 to 70s, transforms only, ease-in-out, alternate), so the colors breathe but never visibly move.
 * - Grain: one tiny noise tile, made once from an SVG turbulence filter, laid over in multiply.
 * - Hatch: 1px white lines every 4px at 35%, shown only in soft patches by a radial mask.
 * - The drift rests when the panel is off screen or the tab is hidden. Reduced motion: still.
 */

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useLive } from "./reveal";

export const PALETTE = {
  sage: "#CFE3D3",
  mist: "#D7E6F1",
  lilac: "#E2DAF2",
  peach: "#F5E2D0",
  sky: "#C3DCEF",
  cream: "#F3EFE6",
} as const;

/* Where each cloud sits, how big it is, how far and how slowly it drifts (one row per cloud). */
const CLOUDS = [
  { x: "-12%", y: "-18%", w: "78%", h: "86%", dx: 9, dy: 7, s: 46 },
  { x: "38%", y: "-24%", w: "86%", h: "80%", dx: -8, dy: 9, s: 58 },
  { x: "-8%", y: "34%", w: "72%", h: "90%", dx: 7, dy: -8, s: 64 },
  { x: "44%", y: "30%", w: "70%", h: "84%", dx: -9, dy: -6, s: 52 },
];

export type MeshProps = {
  /** 3 or 4 colors (the clouds). The base is always cream. */
  palette: string[];
  /** 0 (still) to 1: how far the clouds wander. */
  drift?: number;
  hatch?: boolean;
  /** 0 to 1: grain strength (0.06 is the page's usual). */
  grain?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Render as a span (for the small round step orbs inside text). */
  inline?: boolean;
};

export function Mesh({ palette, drift = 0.5, hatch = false, grain = 0.06, className, style, children, inline }: MeshProps) {
  const ref = useRef<HTMLElement>(null);
  const live = useLive(ref);
  const colors = palette.length >= 4 ? palette.slice(0, 4) : [...palette, palette[0]].slice(0, 4);
  const Tag = inline ? "span" : "div";
  return (
    <Tag
      ref={ref as never}
      className={className ? `nf-mesh ${className}` : "nf-mesh"}
      data-run={live ? "" : undefined}
      data-hatch={hatch ? "" : undefined}
      style={{ "--nf-grain": Math.max(0, Math.min(1, grain)), "--nf-drift": Math.max(0, Math.min(1, drift)), ...style } as CSSProperties}
    >
      <span className="nf-mesh-clouds" aria-hidden="true">
        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className="nf-cloud"
            style={
              {
                "--c": colors[i],
                left: c.x,
                top: c.y,
                width: c.w,
                height: c.h,
                "--dx": `${c.dx}%`,
                "--dy": `${c.dy}%`,
                animationDuration: `${c.s}s`,
                animationDelay: `${-c.s * 0.37 * i}s`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      {children}
    </Tag>
  );
}
