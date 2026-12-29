"use client";

import { useEffect, useState } from "react";
import { Screen } from "@/components/site/tv-screen";
import { PaperRollSlider } from "./paper-roll-slider";
import { DEMO_PAIR } from "./demo";

/** On the tube nobody drags it, so the paper goes back and forth by itself. */
const STOPS = [46, 14, 82];
const REST_MS = 2600;

export default function PaperRollSliderChannel() {
  const [stop, setStop] = useState(-1);
  useEffect(() => {
    const first = setTimeout(() => setStop(0), 700);
    const next = setInterval(() => setStop((i) => (i + 1) % STOPS.length), REST_MS);
    return () => {
      clearTimeout(first);
      clearInterval(next);
    };
  }, []);
  return (
    <Screen>
      <div className="grid h-full place-items-center px-[9%] pt-[5%] [container-type:size]">
        <PaperRollSlider
          {...DEMO_PAIR}
          beforeLabel=""
          afterLabel=""
          radius="8px"
          position={stop < 0 ? 96 : STOPS[stop]}
          style={{ width: "min(100cqw, 82cqh * 1.5)" }}
        />
      </div>
    </Screen>
  );
}
