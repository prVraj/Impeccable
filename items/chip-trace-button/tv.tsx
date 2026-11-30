"use client";

import { useEffect, useRef } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { ChipTraceButton } from "./chip-trace-button";

/** Where the pretend clicks land on the button, left to right and back, as parts of its width and height. */
const SPOTS: [number, number][] = [
  [0.22, 0.4],
  [0.7, 0.62],
  [0.45, 0.3],
  [0.85, 0.5],
];

/** The button alone on the tube. It is clicked on its own every couple of seconds, each time in a new spot. */
export default function ChipTraceButtonChannel({ onLoop }: ChannelProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // Tells the iMac when one board starts and has fully left, so it never cuts away mid-way.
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
      el.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy }),
      );
      end = window.setTimeout(() => beat.current?.("end"), 2400);
    };
    const first = window.setTimeout(click, 700);
    const every = window.setInterval(click, 2900);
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
        <ChipTraceButton
          ref={ref}
          tabIndex={-1}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          Create New
        </ChipTraceButton>
      </div>
    </Screen>
  );
}
