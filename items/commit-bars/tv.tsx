"use client";

import { useEffect, useRef, useState } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { CommitBars, type CommitBarsView } from "./commit-bars";
import { YEAR } from "./data";

const WIDE = 430;
const HALF = YEAR.slice(-178);
const VIEWS: CommitBarsView[] = ["3d", "bar", "2d"];
const FIRST_MS = 3600; // the bars grow, then rest
const REST_MS = 2900;

/** On the tube nobody clicks, so the same half year goes from 3D to one bar a week to flat, and back. */
export default function CommitBarsChannel({ onLoop }: ChannelProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [i, setI] = useState(0);
  const loop = useRef(onLoop);
  useEffect(() => {
    loop.current = onLoop;
  }, [onLoop]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale((el.clientWidth * 0.98) / WIDE);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const next = setTimeout(() => setI((n) => n + 1), i ? REST_MS : FIRST_MS);
    if (!i) return () => clearTimeout(next);
    // Tells the iMac when the bars are on their way and when they have settled.
    loop.current?.("start");
    const done = setTimeout(() => loop.current?.("end"), 1500);
    return () => {
      clearTimeout(next);
      clearTimeout(done);
    };
  }, [i]);
  return (
    <Screen>
      <div ref={box} className="relative h-full overflow-hidden">
        {scale > 0 && (
          <div className="absolute top-1/2 left-1/2" style={{ width: WIDE, transform: `translate(-50%, -50%) scale(${scale})` }}>
            <CommitBars days={HALF} view={VIEWS[i % VIEWS.length]} views={["3d"]} header={false} footer={false} height={1.1} turn={-18} tilt={34} />
          </div>
        )}
      </div>
    </Screen>
  );
}
