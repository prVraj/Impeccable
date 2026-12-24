"use client";

import { Screen } from "@/components/site/tv-screen";
import { BandsLoader } from "./bands-loader";

/** One bar on the tube, filling at its own pace. */
export default function BandsLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <BandsLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
