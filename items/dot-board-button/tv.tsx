"use client";

import { useEffect, useRef, useState } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { DotBoardButton } from "./dot-board-button";

/** What the board says, one after another. */
const LINES = ["Impeccable", "For humans", "Get started"];

/** The button alone on the tube. Every few seconds it is pressed on its own and writes its next line. */
export default function DotBoardButtonChannel({ onLoop }: ChannelProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  // Tells the iMac when one line starts and is fully written, so it never cuts away half way.
  const beat = useRef(onLoop);
  useEffect(() => {
    beat.current = onLoop;
  }, [onLoop]);
  useEffect(() => {
    let end = 0, lift = 0;
    const press = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      beat.current?.("start");
      // A pretend finger press: the dim dots quiet down and a band rolls out, then the finger lifts.
      // Touch, so the site's own click burst (mouse only) never draws on the tube.
      const at = { bubbles: false, button: 0, pointerType: "touch", clientX: r.left + r.width * 0.3, clientY: r.top + r.height / 2 };
      el.dispatchEvent(new PointerEvent("pointerdown", at));
      lift = window.setTimeout(() => el.dispatchEvent(new PointerEvent("pointerup", at)), 700);
      setN((v) => v + 1);
      end = window.setTimeout(() => beat.current?.("end"), 2000);
    };
    const every = window.setInterval(press, 3400);
    return () => {
      window.clearInterval(every);
      window.clearTimeout(end);
      window.clearTimeout(lift);
    };
  }, []);
  return (
    <Screen>
      <div className="dots grid h-full place-items-center">
        <DotBoardButton ref={ref} tabIndex={-1}>
          {LINES[n % LINES.length]}
        </DotBoardButton>
      </div>
    </Screen>
  );
}
