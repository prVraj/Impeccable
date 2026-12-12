"use client";

import type { CSSProperties } from "react";
import { StitchGrid } from "@/items/stitch-grid/stitch-grid";
import { BOOK, Badge, Btn } from "./parts";
import { Reveal, Words } from "./reveal";
import { Spiral } from "./spiral";

/**
 * Hero: centered, on a very faint Stitch Grid that is gone before the buttons.
 * Behind it, a background layer the full width of the page: the spiral arc, a thin slice of a big ring
 * that crowns just above the lead, runs through the buttons and curves down to the bottom corners
 * (weaves in from 700ms). It takes no space, so nothing around it moves.
 * Load in: badge (0ms), H1 words (150ms), lead (600ms), arc (700ms), buttons (800ms, 80ms apart).
 */
export function Hero() {
  return (
    <StitchGrid type="fade" size={72} className="nf-hero-grid">
      <Reveal now className="nf-frame nf-hero" as="div">
        <Spiral className="nf-hero-spiral" top=".nf-hero-lead" through=".nf-hero-cta" />
        <Badge beam live className="nf-fade" style={{ "--d": "0ms" } as CSSProperties}>
          Accepting 2 more projects for Q1 2027
        </Badge>
        <Words as="h1" text="We build SaaS that big teams trust." className="nf-display" now start={150} />
        <p className="nf-lead nf-hero-lead nf-fade" style={{ "--d": "600ms" } as CSSProperties}>
          Northfold is a product studio for large companies. We design, build and scale software people actually enjoy using, from the first
          sketch to millions of users.
        </p>
        <div className="nf-hero-cta">
          <Btn href="#process" variant="secondary" className="nf-rise" style={{ "--d": "800ms" } as CSSProperties}>
            See our process
          </Btn>
          <Btn href={BOOK} className="nf-rise" style={{ "--d": "880ms" } as CSSProperties}>
            Book a call
          </Btn>
        </div>
      </Reveal>
    </StitchGrid>
  );
}
