"use client";

import { SlatsLoader } from "./slats-loader";

/** The preview: one bar filling, turning green and starting over. */
export function SlatsLoaderDemo() {
  return (
    <div className="card grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <SlatsLoader label="Adding Impeccable motion" style={{ maxWidth: 440 }} />
    </div>
  );
}
