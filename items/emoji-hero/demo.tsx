"use client";

import { useEffect, useRef, useState } from "react";
import { EmojiHero } from "./emoji-hero";

/**
 * Ten real Impeccable items: round-friendly 160px crops of their own preview stills
 * (WebP, about 33KB for all ten, public/emoji-hero). The same set suits light and dark.
 */
export const DEMO_PICTURES = [
  "burning-glass",
  "chain-testimonials",
  "orrery-gallery",
  "tumble-gallery",
  "comet-button",
  "cube-flip-image",
  "infinite-curl-gallery",
  "reel-stats",
  "spindle-gallery",
  "liquid-orbit-loader",
].map((slug) => `/emoji-hero/${slug}.webp`);

export const DEMO_TITLE = "Components that\nfeel alive";
const DEMO_TEXT =
  "Impeccable UI is a free library of animated components, sections and templates. Copy one in, or let your AI blend it into your brand.";

const PILL =
  "card press inline-flex h-10 items-center rounded-full px-5 text-sm font-medium text-[var(--fg)] transition-[transform,box-shadow] hover:shadow-[0_0_0_1px_var(--faint)]";

/** The preview: a hero for Impeccable UI. Emoji (default) or Images, from the Type dropdown. */
export function EmojiHeroDemo({ type = "emoji" }: { type?: string }) {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <EmojiHero
        title={DEMO_TITLE}
        description={DEMO_TEXT}
        images={type === "images" ? DEMO_PICTURES : undefined}
        as="h2"
        style={{ minHeight: "clamp(460px, 60cqi, 600px)" }}
      >
        <a href="/components" className={PILL}>
          Browse components
        </a>
        <span className="text-copy-14 text-[var(--muted)]">Loved by 100k+ humans</span>
      </EmojiHero>
    </div>
  );
}

/**
 * A live, shrunken copy of the section for its card on the Hero sections page:
 * drawn at a laptop size (960 x 600) and scaled down to the card. Not clickable.
 */
function ScaledPage({ children, width = 960, height = 600 }: { children: React.ReactNode; width?: number; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / width);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }} aria-hidden="true">
      <div inert className="pointer-events-none absolute top-0 left-0 origin-top-left select-none" style={{ width, height, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** Emoji Hero as a card thumbnail on the Hero sections page. Every family member's demo.tsx exports a Thumb. */
export function Thumb() {
  return (
    <ScaledPage>
      <EmojiHero title={DEMO_TITLE} description={DEMO_TEXT} as="h2" hover={false} style={{ height: 600 }}>
        <span className={PILL}>Browse components</span>
      </EmojiHero>
    </ScaledPage>
  );
}
