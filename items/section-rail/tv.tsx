"use client";

import { useEffect, useRef } from "react";
import { Screen } from "@/components/site/tv-screen";
import { SectionRail } from "./section-rail";
import { useDark } from "./demo";

/** Small screen, so each section is just real items as pictures and the names do the talking. */
const TV = [
  { title: "Impeccable UI", shots: ["orrery-gallery"] },
  { title: "Components", shots: ["spindle-gallery", "peek-list"] },
  { title: "Buttons", shots: ["comet-button", "chip-trace-button"] },
  { title: "Loaders", shots: ["liquid-orbit-loader", "tug-of-work-loader"] },
  { title: "Get started", shots: ["settle-counter"] },
];

const DOWN_MS = 11000; // a slow scroll from the first section to the last
const HOLD_MS = 1600; // a breath at each end

/** The demo sections scroll on their own, down and back up, so the names fly on the tube. */
export default function SectionRailChannel() {
  const dark = useDark();
  const sections = TV.map((t) => ({
    title: t.title,
    content: (
      <div className="flex flex-col gap-2 px-3 pb-6 pt-14">
        {t.shots.map((slug) => (
          <img
            key={slug}
            src={`/previews/${slug}-${dark ? "dark" : "light"}.webp`}
            alt=""
            draggable={false}
            className="block aspect-[3/2] w-[70%] rounded-lg border border-[var(--line)] object-cover"
          />
        ))}
      </div>
    ),
  }));
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(".srl");
    if (!el) return;
    let raf = 0;
    let t0 = performance.now();
    let down = true;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const step = (now: number) => {
      const max = el.scrollHeight - el.clientHeight;
      const dur = down ? DOWN_MS : DOWN_MS * 0.6;
      const t = Math.min(1, Math.max(0, (now - t0 - HOLD_MS) / dur));
      el.scrollTop = max * (down ? ease(t) : 1 - ease(t));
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
      <div ref={box} className="@container h-full" style={{ pointerEvents: "none" }}>
        <SectionRail sections={sections} height="100%" />
      </div>
    </Screen>
  );
}
