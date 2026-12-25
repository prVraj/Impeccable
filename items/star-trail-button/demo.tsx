"use client";

import { StarTrailButton } from "./star-trail-button";

/** The preview: one button on the card. Faint stars turn by themselves. Point at it and they light up. Press to spin the sky. */
export function StarTrailButtonDemo() {
  return (
    <div className="card grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <StarTrailButton>Galaxy</StarTrailButton>
    </div>
  );
}
