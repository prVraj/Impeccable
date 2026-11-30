"use client";

import { Screen } from "@/components/site/tv-screen";
import { StitchGrid } from "./stitch-grid";

/** The fading grid fills the tube with smaller squares, so a few rows show on the small screen. */
export default function StitchGridChannel() {
  return (
    <Screen>
      <StitchGrid size={24} dash={2} className="flex h-full w-full items-center justify-center">
        <p className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--fg)]">Made for humans</p>
      </StitchGrid>
    </Screen>
  );
}
