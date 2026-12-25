"use client";

import { LiveWireButton } from "./live-wire-button";

/** The preview: one button on the card. Point at it and the two ends run to your pointer; press to close the ring. */
export function LiveWireButtonDemo() {
  return (
    <div className="card grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <LiveWireButton>Get started</LiveWireButton>
    </div>
  );
}
