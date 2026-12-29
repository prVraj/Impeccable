"use client";

import { PaperRollSlider } from "./paper-roll-slider";

/** The Impeccable home page as a pencil sketch, and the real one. They line up, so the roll turns one into the other. */
export const DEMO_PAIR = {
  before: "/paper-roll-slider/sketch.webp",
  after: "/paper-roll-slider/page.webp",
  beforeAlt: "A pencil sketch of the Impeccable home page, with notes in violet",
  afterAlt: "The finished Impeccable home page in dark mode",
  beforeLabel: "Sketch",
  afterLabel: "Live page",
} as const;

export type PaperRollType = "stay" | "spring-back";

/** The preview. `type` comes from the docs page's Type dropdown. (data-click-pop keeps the site's own click lines away.) */
export function PaperRollSliderDemo({ type = "stay" }: { type?: PaperRollType }) {
  const spring = type === "spring-back";
  return (
    <div className="card rounded-2xl px-5 pt-12 pb-9 @min-[40rem]:px-14 @min-[40rem]:pt-16 @min-[40rem]:pb-14" data-click-pop="">
      <PaperRollSlider key={type} {...DEMO_PAIR} springBack={spring} defaultPosition={spring ? 14 : 50} />
    </div>
  );
}

/** Types: both side by side, each one live. */
export function PaperRollSliderTypesDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["stay", "spring-back"] as const).map((type) => (
        <figure key={type} className="card m-0 rounded-2xl px-7 pt-10 pb-5" data-click-pop="">
          <PaperRollSlider
            {...DEMO_PAIR}
            label={type === "stay" ? "Compare, and it stays where you leave it" : "Compare, and it rolls back when you let go"}
            beforeLabel=""
            afterLabel=""
            intro={false}
            springBack={type === "spring-back"}
            defaultPosition={type === "spring-back" ? 14 : 55}
          />
          <figcaption className="mt-6 text-center text-label-13 text-[var(--muted)]">
            {type === "stay" ? "Stay" : "Spring back"}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
