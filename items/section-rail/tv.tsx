"use client";

import { useEffect, useRef } from "react";
import { Screen } from "@/components/site/tv-screen";
import { SectionRail } from "./section-rail";
/** Small screen, so each section is a heading and one short line; the names do the moving. */
const TV = [
  { title: "Impeccable UI", head: "Let's make something for Humans once again.", line: "React components that move, one file each." },
  { title: "Components", head: "Pieces with a pulse.", line: "Galleries, lists and counters that answer your hand." },
  { title: "Buttons", head: "Buttons people want to press.", line: "A press you can feel, a calm wait, a small lift." },
  { title: "Loaders", head: "Waiting, made watchable.", line: "Calm enough to look at for more than a second." },
  { title: "Get started", head: "Make it yours today.", line: "One command, or a prompt that fits your brand." },
];

const DOWN_MS = 11000; // a slow scroll from the first section to the last
const HOLD_MS = 1600; // a breath at each end

/** The demo sections scroll on their own, down and back up, so the names fly on the tube. */
export default function SectionRailChannel() {
  const sections = TV.map((t) => ({
    title: t.title,
    content: (
      <div className="px-3 pb-24 pt-16">
        <p className="max-w-[18ch] text-[13px] font-semibold leading-[1.3] text-[var(--fg)]">{t.head}</p>
        <p className="mt-1.5 max-w-[26ch] text-[10px] leading-[1.5] text-[var(--muted)]">{t.line}</p>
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
        <SectionRail sections={sections} height="100%" keep={1} />
      </div>
    </Screen>
  );
}
