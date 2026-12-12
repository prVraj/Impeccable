"use client";

import { useEffect, useRef, useState } from "react";
import { Screen } from "@/components/site/tv-screen";
import { EmojiHero } from "./emoji-hero";
import { DEMO_TITLE } from "./demo";

/** The hero at a laptop width, scaled to the tube. Letters turn as it comes on; point at one on the TV to turn it again. */
export default function EmojiHeroChannel() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const W = 720;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <Screen>
      <div ref={box} className="relative flex h-full items-center overflow-hidden">
        <div className="shrink-0 origin-left" style={{ width: W, transform: `scale(${scale})` }}>
          <EmojiHero title={DEMO_TITLE} description={null} as="h2" style={{ padding: "0 24px", background: "transparent" }} />
        </div>
      </div>
    </Screen>
  );
}
