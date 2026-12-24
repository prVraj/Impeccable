"use client";

import { Screen } from "@/components/site/tv-screen";
import { LiquidLoader } from "./liquid-loader";

/** One bar on the tube, filling at its own pace. */
export default function LiquidLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <LiquidLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
