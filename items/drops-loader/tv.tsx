"use client";

import { Screen } from "@/components/site/tv-screen";
import { DropsLoader } from "./drops-loader";

/** One bar on the tube, filling at its own pace. */
export default function DropsLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <DropsLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
