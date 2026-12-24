"use client";

import { Screen } from "@/components/site/tv-screen";
import { GrainLoader } from "./grain-loader";

/** One bar on the tube, filling at its own pace. */
export default function GrainLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <GrainLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
