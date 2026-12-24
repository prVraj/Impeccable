"use client";

import { Screen } from "@/components/site/tv-screen";
import { DiamondLoader } from "./diamond-loader";

/** One bar on the tube, filling at its own pace. */
export default function DiamondLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <DiamondLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
