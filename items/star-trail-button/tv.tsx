"use client";

import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { TvPointer, type Stop } from "@/components/site/tv-pointer";
import { StarTrailButton } from "./star-trail-button";

/** In from below, a long stay while the trails grow, one press, across, and away. */
const STOPS: Stop[] = [
  { at: 0, x: 1.1, y: 2.1 },
  { at: 900, x: 0.78, y: 0.62 },
  { at: 2300, x: 0.78, y: 0.62 },
  { at: 3300, x: 0.3, y: 0.55 },
  { at: 4000, x: 0.3, y: 0.55, press: true },
  { at: 4900, x: 0.3, y: 0.55 },
  { at: 6100, x: 0.3, y: 0.55 },
  { at: 6800, x: 1.1, y: 2.1 },
];

/** The button alone on the tube, with a drawn pointer that visits it every few seconds. */
export default function StarTrailButtonChannel({ onLoop }: ChannelProps) {
  return (
    <Screen>
      <TvPointer stops={STOPS} lap={8200} onLoop={onLoop}>
        <StarTrailButton tabIndex={-1}>Galaxy</StarTrailButton>
      </TvPointer>
    </Screen>
  );
}
