"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Group } from "@/lib/site";
import { cx } from "@/lib/utils";
import { LibraryCard } from "./library-card";

export type GridItem = { slug: string; name: string; blurb: string; group: Group; still: boolean };

/**
 * The /components list with its filter row (2026-12-24): All, then one pill per group shown on the page
 * (app/components/page.tsx picks the groups), so people can see one group at a time.
 *
 * - Same look as the Preview | Code switch: a soft gray track, a white card sliding under the picked pill.
 * - The pick lives in the address (?group=buttons), so a filtered list can be shared or reloaded.
 *   The page is built as plain files, so the address is read once the page is in the browser.
 * - Picking a group swaps the cards; they rise in again calmly, a few at a time (CSS in app/components/page.tsx).
 * - Phones: the row scrolls sideways, its edges fade out while there is more to see, and the picked pill
 *   scrolls into view. Nothing here needs hover.
 */
export function LibraryGrid({ items, groups }: { items: GridItem[]; groups: { id: Group; label: string }[] }) {
  // Only groups that have something in them get a pill.
  const filters = [{ id: "all", label: "All" }, ...groups.filter((g) => items.some((i) => i.group === g.id))];
  const [pick, setPick] = useState("all");

  useEffect(() => {
    const g = new URLSearchParams(location.search).get("group");
    if (g && filters.some((f) => f.id === g)) setPick(g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (id: string) => {
    setPick(id);
    const url = new URL(location.href);
    if (id === "all") url.searchParams.delete("group");
    else url.searchParams.set("group", id);
    history.replaceState(history.state, "", url);
  };

  const shown = pick === "all" ? items : items.filter((i) => i.group === pick);

  return (
    <>
      <FilterRow filters={filters} pick={pick} onPick={choose} label="Show one group" controls="library-list" />
      {/* A new key per pick: the cards mount again, so they rise in again. */}
      <ul id="library-list" key={pick} className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 wide:grid-cols-4">
        {shown.map((i, n) => (
          <li key={i.slug} className="flex">
            <LibraryCard slug={i.slug} name={i.name} blurb={i.blurb} still={i.still} index={n} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** The pill row with the white card under the pick. Shared by /components and /blogs. Styles: .lib-filter in app/globals.css. */
export function FilterRow({
  filters,
  pick,
  onPick,
  label,
  controls,
}: {
  filters: { id: string; label: string }[];
  pick: string;
  onPick: (id: string) => void;
  /** What the row does, for screen readers ("Show one group"). */
  label: string;
  /** The id of the list it filters. */
  controls: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);
  const [glide, setGlide] = useState(false); // no slide on the first paint, only when the pick changes
  const [edges, setEdges] = useState({ start: false, end: false });

  // Where the white card sits: under the picked pill.
  const measure = useCallback(() => {
    const b = buttons.current.get(pick);
    if (b) setMark({ x: b.offsetLeft, w: b.offsetWidth });
  }, [pick]);

  // Which edges have more pills behind them (phones), so only those fade.
  const readEdges = useCallback(() => {
    const s = scroller.current;
    if (!s) return;
    setEdges({ start: s.scrollLeft > 2, end: s.scrollLeft + s.clientWidth < s.scrollWidth - 2 });
  }, []);

  useLayoutEffect(measure, [measure]);

  useEffect(() => {
    const s = scroller.current;
    if (!s) return;
    const ro = new ResizeObserver(() => {
      measure();
      readEdges();
    });
    ro.observe(s);
    readEdges();
    return () => ro.disconnect();
  }, [measure, readEdges]);

  // Keep the picked pill in view on a narrow screen.
  useEffect(() => {
    const s = scroller.current;
    const b = buttons.current.get(pick);
    if (!s || !b || s.scrollWidth <= s.clientWidth) return;
    const left = b.offsetLeft - 24;
    const right = b.offsetLeft + b.offsetWidth + 24 - s.clientWidth;
    const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (s.scrollLeft > left) s.scrollTo({ left, behavior: smooth });
    else if (s.scrollLeft < right) s.scrollTo({ left: right, behavior: smooth });
  }, [pick]);

  const go = (id: string) => {
    setGlide(true);
    onPick(id);
  };

  // Arrow keys move between pills, like any tab row.
  const onKey = (e: KeyboardEvent) => {
    const at = filters.findIndex((f) => f.id === pick);
    const to =
      e.key === "ArrowRight" ? (at + 1) % filters.length
      : e.key === "ArrowLeft" ? (at - 1 + filters.length) % filters.length
      : e.key === "Home" ? 0
      : e.key === "End" ? filters.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    go(filters[to].id);
    buttons.current.get(filters[to].id)?.focus();
  };

  return (
    <div
      ref={scroller}
      onScroll={readEdges}
      className="lib-filter no-scrollbar overflow-x-auto"
      data-fade-start={edges.start || undefined}
      data-fade-end={edges.end || undefined}
    >
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKey}
        className="relative inline-flex rounded-xl bg-[var(--panel-2)] p-1 shadow-[inset_0_0_0_1px_var(--line)]"
      >
        {mark && (
          <span
            aria-hidden="true"
            className={cx("lib-filter-mark absolute inset-y-1 left-0 rounded-lg", glide && "lib-filter-glide")}
            style={{ width: mark.w, transform: `translateX(${mark.x}px)` }}
          />
        )}
        {filters.map((f) => (
          <button
            key={f.id}
            ref={(el) => {
              if (el) buttons.current.set(f.id, el);
              else buttons.current.delete(f.id);
            }}
            type="button"
            role="tab"
            aria-selected={pick === f.id}
            aria-controls={controls}
            tabIndex={pick === f.id ? 0 : -1}
            onClick={() => go(f.id)}
            className={cx(
              "press relative z-10 inline-flex h-8 shrink-0 items-center rounded-lg px-3.5 text-label-13 font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
              pick === f.id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
