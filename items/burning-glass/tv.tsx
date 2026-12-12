"use client";

import { Screen } from "@/components/site/tv-screen";
import { BurningGlass } from "./burning-glass";

/** The glass wall fills the tube; the fire opens in the middle and spreads across every tile. */
export default function BurningGlassChannel() {
  return (
    <Screen>
      <BurningGlass tile={30} gap={3} radius={7} className="h-full w-full" />
    </Screen>
  );
}
