"use client";

import { useEffect, useRef, useState } from "react";
import { StitchGrid } from "@/items/stitch-grid/stitch-grid";
import { VelvetGrain } from "@/items/velvet-grain/velvet-grain";
import { Globe } from "./globe";
import { Chevron, Cta, LinkBadge } from "./parts";
import { Letters, LineRise } from "./reveal";
import { GITHUB } from "@/lib/site";

/**
 * The hero. Load-in (ms from when the page wakes up):
 *   0 grid fades in · 150 nav rises · 300 badge draws, then types · 400 grain and glow fade in ·
 *   450 H1 letters · 600 globe points spread out · 900 lead rises line by line ·
 *   1200 the two Dot Board buttons mount and play their own wake · about 2.2s everything settled.
 */
export function Hero({ latest }: { latest: { name: string; slug: string } }) {
  const hero = useRef<HTMLElement>(null);
  const [awake, setAwake] = useState(false);
  const [buttons, setButtons] = useState(false);

  useEffect(() => {
    setAwake(true);
    // With reduced motion everything is simply there, buttons included.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setButtons(true), still ? 0 : 1200);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section ref={hero} className="lp-sec lp-hero" data-in={awake ? "" : undefined} aria-labelledby="lp-h1">
      <div className="lp-frame lp-hero-frame">
        <div className="lp-hero-bg" aria-hidden="true">
          <div className="lp-hero-grid">
            <StitchGrid type="fade" color="var(--lp-fg)" className="lp-fill" />
          </div>
          {/* Warm grain from the bottom up: people can brush it with the pointer, also through the globe. */}
          <div className="lp-hero-grain">
            <VelvetGrain color="var(--lp-ember-400)" density={0.55} className="lp-fill" />
          </div>
          <div className="lp-hero-glow" />
          <Globe host={hero} start={600} />
        </div>

        <div className="lp-hero-content">
          <LinkBadge href={`/docs/${latest.slug}`} parts={[{ text: "New", dot: true }, { text: latest.name, chevron: <Chevron /> }]} start={300} now />
          <Letters as="h1" id="lp-h1" text="Give your AI agent taste." className="lp-display lp-hero-h1" start={450} now />
          <LineRise
            className="lp-lead lp-hero-lead"
            start={900}
            now
            text="Animated React components with prompts your coding agent understands. Paste one, and it ships."
          />
          <div className="lp-hero-ctas">
            {buttons ? (
              <>
                <Cta href="/components" short="Browse all">Browse components</Cta>
                <Cta href={GITHUB} external quiet>
                  Star on GitHub
                </Cta>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
