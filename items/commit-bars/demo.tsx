"use client";

import { useEffect, useState } from "react";
import { CommitBars, type CommitBarsView } from "./commit-bars";
import { YEAR } from "./data";

const PROFILE = { label: "GitHub", href: "https://github.com/prVraj/Impeccable" };

/**
 * The preview. It starts on `type` from the docs page's Type dropdown, and tells the dropdown when its own
 * switch picks another. (data-click-pop keeps the site's own click lines away from the bars.)
 */
export function CommitBarsDemo({ type = "3d", onTypeChange }: { type?: CommitBarsView; onTypeChange?: (id: string) => void }) {
  const [view, setView] = useState<CommitBarsView>(type);
  useEffect(() => setView(type), [type]);
  return (
    <div className="card rounded-2xl px-4 pt-6 pb-4 @min-[40rem]:px-8 @min-[40rem]:pt-8 @min-[40rem]:pb-6" data-click-pop="">
      <CommitBars
        days={YEAR}
        profile={PROFILE}
        view={view}
        onViewChange={(v) => {
          setView(v);
          onTypeChange?.(v);
        }}
      />
    </div>
  );
}

const TYPES: { id: CommitBarsView; label: string }[] = [
  { id: "3d", label: "3D" },
  { id: "2d", label: "2D" },
  { id: "bar", label: "Bar" },
];

/** Types: each view on its own, without the header and the footer. Every one opens its card on a click. */
export function CommitBarsTypesDemo() {
  return (
    <div className="grid gap-3">
      {TYPES.map((t) => (
        <figure key={t.id} className="card m-0 rounded-2xl px-4 pt-2 pb-5" data-click-pop="">
          <CommitBars days={YEAR} views={[t.id]} defaultView={t.id} header={false} footer={false} />
          <figcaption className="mt-3 text-center text-label-13 text-[var(--muted)]">{t.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
