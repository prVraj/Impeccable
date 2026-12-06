"use client";

import type { CSSProperties } from "react";
import { StitchGrid } from "@/items/stitch-grid/stitch-grid";
import { Badge, Btn } from "./parts";
import { Reveal, Words } from "./reveal";

/**
 * Hero: centered, on a very faint Stitch Grid that is gone before the buttons.
 * Load in: badge (0ms), H1 words (150ms), lead (600ms), buttons (800ms, 80ms apart).
 */
export function Hero() {
  return (
    <StitchGrid type="fade" size={72} color="color-mix(in srgb, var(--nf-ink) 45%, transparent)" className="nf-hero-grid">
      <Reveal now className="nf-frame nf-hero" as="div">
        <Badge dot className="nf-fade" style={{ "--d": "0ms" } as CSSProperties}>
          Now booking projects for 2027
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
          <Btn href="#contact" className="nf-rise" style={{ "--d": "880ms" } as CSSProperties}>
            Book a call
          </Btn>
        </div>
      </Reveal>
    </StitchGrid>
  );
}
