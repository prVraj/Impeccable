"use client";

import { Screen } from "@/components/site/tv-screen";
import { SlatsLoader } from "./slats-loader";

/** One bar on the tube, filling and turning green. */
export default function SlatsLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <SlatsLoader label="Adding motion" height={36} duration={4200} />
      </div>
    </Screen>
  );
}
