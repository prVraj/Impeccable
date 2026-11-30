"use client";

import { ChipTraceButton } from "./chip-trace-button";

/** The preview: one button on the dotted card. Click anywhere on it and the board lights up from that spot. */
export function ChipTraceButtonDemo() {
  return (
    <div className="card dots grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <ChipTraceButton>Create New</ChipTraceButton>
    </div>
  );
}
