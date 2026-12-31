"use client";

import { useEffect, useState } from "react";
import { Screen } from "@/components/site/tv-screen";
import { PeelBack } from "./peel-back";
import { DEMO_PICTURES } from "./demo";

/** On the tube nobody pulls it, so the film comes off and lies down again by itself. */
const STOPS = [30, 74, 12];
const REST_MS = 3400;

export default function PeelBackChannel() {
  const [stop, setStop] = useState(-1);
  useEffect(() => {
    const first = setTimeout(() => setStop(0), 500);
    const next = setInterval(() => setStop((i) => (i + 1) % STOPS.length), REST_MS);
    return () => {
      clearTimeout(first);
      clearInterval(next);
    };
  }, []);
  return (
    <Screen>
      <div className="grid h-full place-items-center [container-type:size]">
        <PeelBack {...DEMO_PICTURES.ribbed} radius="8px" peel={stop < 0 ? 0 : STOPS[stop]} style={{ width: "min(70cqw, 84cqh * 0.8)" }} />
      </div>
    </Screen>
  );
}
