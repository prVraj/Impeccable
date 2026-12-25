"use client";

import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { TvPointer, type Stop } from "@/components/site/tv-pointer";
import { LodestoneButton } from "./lodestone-button";

/** In from the right, along the plate, one press, back across, and away. */
const STOPS: Stop[] = [
  { at: 0, x: 1.3, y: 1.9 },
  { at: 900, x: 0.86, y: 0.6 },
  { at: 1900, x: 0.86, y: 0.6 },
  { at: 2900, x: 0.18, y: 0.5 },
  { at: 3500, x: 0.18, y: 0.5, press: true },
  { at: 4300, x: 0.18, y: 0.5 },
  { at: 5500, x: 0.8, y: 0.8 },
  { at: 6200, x: 1.3, y: 1.9 },
];

/** The button alone on the tube, with a drawn pointer that visits it every few seconds. */
export default function LodestoneButtonChannel({ onLoop }: ChannelProps) {
  return (
    <Screen>
      <TvPointer stops={STOPS} lap={7600} onLoop={onLoop}>
        <LodestoneButton tabIndex={-1}>Create</LodestoneButton>
      </TvPointer>
    </Screen>
  );
}
