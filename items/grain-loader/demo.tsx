"use client";

import { GrainLoader } from "./grain-loader";

/** The preview: one bar filling, finishing and starting over. */
export function GrainLoaderDemo() {
  return (
    <div className="card grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <GrainLoader label="Adding Impeccable motion" style={{ maxWidth: 440 }} />
    </div>
  );
}
