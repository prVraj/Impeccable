"use client";

import { useEffect, useRef } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { FrostButton } from "./frost-button";

/** Where the pretend clicks land on the button, as parts of its width and height: near one corner, then the other. */
const SPOTS: [number, number][] = [
  [0.8, 0.35],
  [0.2, 0.65],
  [0.55, 0.5],
];

/** The button alone on the tube. Its ice lives on its own, and every few seconds it is clicked and cracks further in. */
export default function FrostButtonChannel({ onLoop }: ChannelProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // Tells the iMac when one crack starts and has fully pulled back, so it never cuts away mid way.
  const beat = useRef(onLoop);
  useEffect(() => {
    beat.current = onLoop;
  }, [onLoop]);
  useEffect(() => {
    let i = 0;
    let end = 0;
    const click = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const [fx, fy] = SPOTS[i++ % SPOTS.length];
      beat.current?.("start");
      // A plain click (no pointer press), so the site's own click burst never draws on the tube.
      el.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy }),
      );
      end = window.setTimeout(() => beat.current?.("end"), 1500);
    };
    const first = window.setTimeout(click, 900);
    const every = window.setInterval(click, 3000);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(end);
      window.clearInterval(every);
    };
  }, []);
  return (
    <Screen>
      <div className="dots grid h-full place-items-center">
        {/* The pretend click must not reach a link around the tube (the /components card is one). */}
        <FrostButton
          ref={ref}
          tabIndex={-1}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          Break the ice
        </FrostButton>
      </div>
    </Screen>
  );
}
