"use client";

import { Screen } from "@/components/site/tv-screen";
import { ThreadsLoader } from "./threads-loader";

/** One bar on the tube, filling at its own pace. */
export default function ThreadsLoaderChannel() {
  return (
    <Screen>
      <div className="flex h-full flex-col justify-center px-[10%]">
        <ThreadsLoader label="Adding motion" duration={5000} />
      </div>
    </Screen>
  );
}
