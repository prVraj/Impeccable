"use client";

import { Screen } from "@/components/site/tv-screen";
import { StardustLoader } from "./stardust-loader";

/** The bar on the tube, looping: sky blue to violet, then a burst of stars at 100. */
export default function StardustLoaderChannel() {
  return (
    <Screen>
      <div className="dots grid h-full place-items-center px-[10%]">
        <StardustLoader height={18} stages={["Loading", "Loading", "Done"]} />
      </div>
    </Screen>
  );
}
