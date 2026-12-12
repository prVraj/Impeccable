"use client";

import { StardustLoader } from "./stardust-loader";

/** Stage names about Impeccable UI itself, so the demo reads like the library at work. */
const STAGES = ["Reading your brand", "Picking colors", "Shaping parts", "Adding motion", "Polishing", "Ready"];

/** The preview: the bar alone on the dotted card, filling, finishing and starting over on its own. */
export function StardustLoaderDemo() {
  return (
    <div className="card dots grid min-h-80 place-items-center rounded-2xl px-6 py-16 @min-[40rem]:min-h-96">
      <StardustLoader stages={STAGES} className="max-w-sm" />
    </div>
  );
}
