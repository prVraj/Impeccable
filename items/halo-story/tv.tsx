"use client";

import { useEffect, useRef } from "react";
import { Screen } from "@/components/site/tv-screen";
import { HaloStory } from "./halo-story";
import { DEMO_FINALE, DEMO_IMAGES } from "./demo";

/** Shorter lines for the small screen. */
const TV_LINES = ["More screens every day,", "made faster than ever.", "Pages pile up,", "but few feel alive.", "We make the parts that do.", "Made for Humans again."];

const DOWN_MS = 15000; // a slow scroll through the whole story
const HOLD_MS = 1800; // a breath at each end
const UP_MS = 5000; // back to the start, quicker

/** The story scrolls on its own, down and back up, so the halo forms and opens on the tube. */
export default function HaloStoryChannel() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(".hs");
    if (!el) return;
    let raf = 0;
    let t0 = performance.now();
    let down = true;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const step = (now: number) => {
      const max = el.scrollHeight - el.clientHeight;
      const t = Math.min(1, Math.max(0, (now - t0 - HOLD_MS) / (down ? DOWN_MS : UP_MS)));
      el.scrollTop = max * (down ? t : 1 - ease(t));
      if (t >= 1) {
        down = !down;
        t0 = now;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Screen>
      <div ref={box} className="h-full" style={{ pointerEvents: "none", ["--hs-text" as string]: "13px" }}>
        <HaloStory images={DEMO_IMAGES} finale={DEMO_FINALE} lines={TV_LINES} height="100%" radius={6} length={6} />
      </div>
    </Screen>
  );
}
