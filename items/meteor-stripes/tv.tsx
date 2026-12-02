"use client";

import { Screen } from "@/components/site/tv-screen";
import { MeteorStripes } from "./meteor-stripes";

/** The stripes fill the tube and the meteor showers run on them, with narrower stripes to suit the small screen. */
export default function MeteorStripesChannel() {
  return (
    <Screen>
      <MeteorStripes gap={8} className="flex h-full w-full items-center justify-center">
        <p className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--fg)]">Made for humans</p>
      </MeteorStripes>
    </Screen>
  );
}
