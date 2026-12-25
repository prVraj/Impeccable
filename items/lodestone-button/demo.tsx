"use client";

import { LodestoneButton } from "./lodestone-button";

/** The preview: one button on the card. Move over it to push the filings away; press to pull them in. */
export function LodestoneButtonDemo() {
  return (
    <div className="card grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <LodestoneButton>Create</LodestoneButton>
    </div>
  );
}
