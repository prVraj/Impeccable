"use client";

import { FrostButton } from "./frost-button";

/** The preview: one button on the dotted card. Press it and the ice in its corners cracks further in. */
export function FrostButtonDemo() {
  return (
    <div className="card dots grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <FrostButton>Break the ice</FrostButton>
    </div>
  );
}
