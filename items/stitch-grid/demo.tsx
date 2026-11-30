"use client";

import { StitchGrid, type StitchGridType } from "./stitch-grid";

const PILL =
  "card press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-[var(--fg)] transition-[transform,box-shadow] hover:shadow-[0_0_0_1px_var(--faint)]";

/** The preview: a quiet hero for Impeccable UI on the grid. `type` comes from the Type dropdown (fade by default). */
export function StitchGridDemo({ type = "fade" }: { type?: StitchGridType }) {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <StitchGrid
        type={type}
        className="flex flex-col items-center justify-center gap-6 px-6 text-center"
        style={{ height: "clamp(440px, 62cqi, 600px)" }}
      >
        <h2 className="max-w-[20ch] text-heading-32 text-balance text-[var(--fg)] @min-[40rem]:text-heading-40">
          Animations that blend right into your project.
        </h2>
        <a href="/components" className={PILL}>
          Browse components
        </a>
      </StitchGrid>
    </div>
  );
}

/** The two types, in the order the Types section shows them. */
export const TYPES: { id: StitchGridType; label: string }[] = [
  { id: "fade", label: "Fade" },
  { id: "full", label: "Full" },
];

/** Types: both side by side, each the real thing. */
export function StitchGridTypesDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {TYPES.map((t) => (
        <div key={t.id} className="card overflow-hidden rounded-2xl">
          <StitchGrid type={t.id} className="flex items-end p-3" style={{ height: 240 }}>
            <span className="text-label-13 text-[var(--muted)]">
              {t.label} · <code className="text-code-12">type=&quot;{t.id}&quot;</code>
            </span>
          </StitchGrid>
        </div>
      ))}
    </div>
  );
}
