"use client";

import type { CSSProperties } from "react";
import { StitchGrid } from "@/items/stitch-grid/stitch-grid";
import { CheckmarkSquare02Icon } from "@/components/site/hugeicons";
import { Band, Cta } from "./parts";
import { Letters, LineRise, Reveal } from "./reveal";

const POINTS = ["Install prompt with every item", "Blend prompt for your design system", "Plain React, no extra packages"];

export function FinalCta() {
  return (
    <section className="lp-sec lp-sec-joined" aria-labelledby="lp-final">
      <Reveal className="lp-frame lp-final">
        <div className="lp-final-bg" aria-hidden="true">
          <StitchGrid type="full" color="var(--lp-fg)" className="lp-fill lp-final-grid" />
          <div className="lp-final-glow" />
          {/* Two thin rings that draw themselves around when the block is seen. */}
          <svg className="lp-rings" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
            <circle cx="500" cy="500" r="300" pathLength={1} />
            <circle cx="500" cy="500" r="440" pathLength={1} style={{ "--d": "250ms" } as CSSProperties} />
          </svg>
        </div>
        <div className="lp-final-content">
          <Letters as="h2" id="lp-final" text="Give your agent taste today." className="lp-h2" />
          <LineRise text="Free and open source. Pick a piece and paste one prompt." className="lp-lead" start={350} />
          <div className="lp-final-cta lp-rise" style={{ "--d": "600ms" } as CSSProperties}>
            <Cta href="/components" short="Browse all">Browse components</Cta>
          </div>
        </div>
      </Reveal>
      <Band>
        <Reveal as="ul" className="lp-grid lp-points">
          {POINTS.map((p, i) => (
            <li key={p} className="lp-cell lp-point">
              <i className="lp-x" aria-hidden="true" />
              <span className="lp-point-in lp-rise" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <CheckmarkSquare02Icon size={20} className="lp-point-icon" />
                <span className="lp-body lp-point-text">{p}</span>
              </span>
            </li>
          ))}
        </Reveal>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
