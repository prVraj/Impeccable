"use client";

import { MeteorStripes, type MeteorStripesDirection } from "./meteor-stripes";

const PILL =
  "card press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-[var(--fg)] transition-[transform,box-shadow] hover:shadow-[0_0_0_1px_var(--faint)]";

/** The preview: a quiet hero for Impeccable UI on the stripes, with stars running down them (or up: `type` comes from the Type dropdown). */
export function MeteorStripesDemo({ type = "down" }: { type?: MeteorStripesDirection }) {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <MeteorStripes
        direction={type}
        className="flex flex-col items-center justify-center gap-6 px-6 text-center"
        style={{ height: "clamp(440px, 62cqi, 600px)" }}
      >
        <h2 className="max-w-[20ch] text-heading-32 text-balance text-[var(--fg)] @min-[40rem]:text-heading-40">
          Animations that blend right into your project.
        </h2>
        <a href="/components" className={PILL}>
          Browse components
        </a>
      </MeteorStripes>
    </div>
  );
}

/** The two directions, in the order the Types section shows them. */
export const DIRECTIONS: { id: MeteorStripesDirection; label: string }[] = [
  { id: "down", label: "Falling" },
  { id: "up", label: "Rising" },
];

/** Types: both directions side by side, each one live and a little busier so a star shows up soon. */
export function MeteorStripesTypesDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {DIRECTIONS.map((d) => (
        <div key={d.id} className="card overflow-hidden rounded-2xl">
          <MeteorStripes direction={d.id} density={2.5} className="flex items-end p-3" style={{ height: 220 }}>
            <span className="text-label-13 text-[var(--muted)]">
              {d.label} · <code className="text-code-12">direction=&quot;{d.id}&quot;</code>
            </span>
          </MeteorStripes>
        </div>
      ))}
    </div>
  );
}
