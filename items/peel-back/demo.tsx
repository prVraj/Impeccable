"use client";

import { PeelBack } from "./peel-back";

export type PeelBackType = "ribbed" | "frosted" | "print";

/** Film needs one picture: what you see through it is made from that one. Print takes two that line up. */
export const DEMO_PICTURES = {
  ribbed: {
    after: "/peel-back/statue.webp",
    afterAlt: "A marble bust of a bearded man with a red cloth tied over his eyes",
  },
  frosted: {
    after: "/peel-back/flower.webp",
    afterAlt: "A magenta chrysanthemum on a pale aqua background",
    film: "frosted",
  },
  print: {
    before: "/peel-back/island-old.webp",
    after: "/peel-back/island.webp",
    beforeAlt: "A small island from above, as a faded sepia photo",
    afterAlt: "The same island in color, green trees in a blue-green sea",
  },
} as const;

/** The preview. `type` comes from the docs page's Type dropdown. (data-click-pop keeps the site's own click lines away.) */
export function PeelBackDemo({ type = "ribbed" }: { type?: PeelBackType }) {
  return (
    <div className="card overflow-hidden rounded-2xl px-10 pt-10 pb-20 @min-[40rem]:pt-14 @min-[40rem]:pb-28" data-click-pop="">
      <PeelBack key={type} {...DEMO_PICTURES[type]} style={{ width: "min(100%, 23.75rem)", marginInline: "auto" }} />
    </div>
  );
}

const LABELS = {
  ribbed: { name: "Ribbed film", control: "Peel off the ribbed film" },
  frosted: { name: "Frosted film", control: "Peel off the frosted film" },
  print: { name: "Print", control: "Peel off the old print" },
} as const;

/** Types: each one live. */
export function PeelBackTypesDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["ribbed", "frosted", "print"] as const).map((type) => (
        <figure key={type} className={`card m-0 overflow-hidden rounded-2xl px-8 pt-9 pb-5 ${type === "print" ? "sm:col-span-2" : ""}`} data-click-pop="">
          <PeelBack
            {...DEMO_PICTURES[type]}
            label={LABELS[type].control}
            style={{ width: "min(100%, 15rem)", marginInline: "auto" }}
          />
          <figcaption className="mt-16 text-center text-label-13 text-[var(--muted)]">{LABELS[type].name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
