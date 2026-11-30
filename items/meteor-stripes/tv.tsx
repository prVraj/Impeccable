"use client";

import { Screen } from "@/components/site/tv-screen";
import { MeteorStripes } from "./meteor-stripes";

/** The stripes fill the tube and stars run down them a little more often than on a page, so one is always in view. */
export default function MeteorStripesChannel() {
  return (
    <Screen>
      <MeteorStripes gap={8} density={4} className="flex h-full w-full items-center justify-center">
        <p className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--fg)]">Made for humans</p>
      </MeteorStripes>
    </Screen>
  );
}
