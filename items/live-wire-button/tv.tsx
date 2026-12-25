"use client";

import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { TvPointer, type Stop } from "@/components/site/tv-pointer";
import { LiveWireButton } from "./live-wire-button";

/** In from below, along the lower edge, one press, across to the right, and away. */
const STOPS: Stop[] = [
  { at: 0, x: 1.1, y: 2.1 },
  { at: 900, x: 0.66, y: 0.72 },
  { at: 2300, x: 0.3, y: 0.7 },
  { at: 2900, x: 0.3, y: 0.7, press: true },
  { at: 3700, x: 0.3, y: 0.7 },
  { at: 4900, x: 0.86, y: 0.5 },
  { at: 5700, x: 1.1, y: 2.1 },
];

/** The button alone on the tube, with a drawn pointer that visits it every few seconds. */
export default function LiveWireButtonChannel({ onLoop }: ChannelProps) {
  return (
    <Screen>
      <TvPointer stops={STOPS} lap={7200} onLoop={onLoop}>
        <LiveWireButton tabIndex={-1}>Get started</LiveWireButton>
      </TvPointer>
    </Screen>
  );
}
