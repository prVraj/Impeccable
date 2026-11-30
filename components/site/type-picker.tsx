"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "@/lib/utils";
import type { ItemType } from "@/lib/site";
import { ArrowDown01Icon, Tick02Icon } from "./hugeicons";

/** The menu comes in calm and goes out fast (the site's motion rule). */
const IN_MS = 240;
const OUT_MS = 120;

/**
 * The Type dropdown next to Preview | Code. It shows only on items with more than
 * one type (the `types` list in their info.ts), so a visitor can switch the live
 * preview between them and see each one at any width, instead of guessing.
 * A listbox: arrows move, Enter or Space picks, Escape closes (and only closes the
 * menu, never the fullscreen view behind it).
 */
export function TypePicker({
  types,
  value,
  onChange,
  align = "start",
}: {
  types: ItemType[];
  value: string;
  onChange: (id: string) => void;
  /** "end" lines the menu's right edge up with the button, for a button near the right edge. */
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  // Stays mounted while it fades out, so closing is a quick fade, not a cut.
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const index = Math.max(
    0,
    types.findIndex((t) => t.id === value),
  );
  const current = types[index];

  useEffect(() => {
    if (open) {
      setMounted(true);
      // One frame at the start state first, so the way in eases.
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(raf);
    }
    setShown(false);
    const t = window.setTimeout(() => setMounted(false), OUT_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Focus the list as it opens, so the arrows work straight away.
  useEffect(() => {
    if (mounted && open) listRef.current?.focus({ preventScroll: true });
  }, [mounted, open]);

  // A press anywhere else closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open]);

  const show = () => {
    setActive(index);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    const t = types[i];
    if (t && t.id !== value) onChange(t.id);
    close();
  };

  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      show();
    }
  };

  const onListKey = (e: KeyboardEvent) => {
    const last = types.length - 1;
    if (e.key === "ArrowDown") setActive((a) => (a >= last ? 0 : a + 1));
    else if (e.key === "ArrowUp") setActive((a) => (a <= 0 ? last : a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") pick(active);
    else if (e.key === "Escape") {
      // Only the menu closes; fullscreen (which also listens for Escape) stays open.
      e.nativeEvent.stopImmediatePropagation();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      close(false);
      return;
    } else return;
    e.preventDefault();
  };

  if (!current) return null;

  return (
    <div
      ref={rootRef}
      className="relative inline-flex min-w-0 rounded-xl bg-[var(--panel-2)] p-1 shadow-[inset_0_0_0_1px_var(--line)]"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`Type: ${current.label}. Change the type in the preview`}
        onClick={() => (open ? close() : show())}
        onKeyDown={onButtonKey}
        className={cx(
          "press inline-flex h-8 min-w-0 items-center gap-1.5 rounded-lg pr-2 pl-3 text-label-13 font-medium text-[var(--fg)] transition-[background-color,box-shadow] duration-200 hover:bg-[var(--panel)] hover:shadow-[var(--shadow-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
          open && "bg-[var(--panel)] shadow-[var(--shadow-card)]",
        )}
      >
        
        <span className="truncate">{current.label}</span>
        <ArrowDown01Icon
          size={14}
          className="shrink-0 text-[var(--muted)] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
          style={{ transform: open ? "rotate(180deg)" : undefined }}
        />
      </button>

      {mounted && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label="Type"
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKey}
          className="card absolute top-full z-40 mt-2 rounded-xl p-1 outline-none motion-reduce:transition-none"
          style={{
            [align === "end" ? "right" : "left"]: 0,
            minWidth: "max(100%, 11rem)",
            boxShadow: "var(--shadow-card), 0 16px 32px -16px rgba(0, 0, 0, 0.28)",
            transformOrigin: align === "end" ? "top right" : "top left",
            opacity: shown ? 1 : 0,
            transform: shown ? "none" : "translateY(-4px) scale(0.98)",
            transition: `opacity ${shown ? IN_MS : OUT_MS}ms var(--ease-out), transform ${shown ? IN_MS : OUT_MS}ms var(--ease-out)`,
          }}
        >
          {types.map((t, i) => {
            const selected = t.id === value;
            return (
              <li
                key={t.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={selected}
                onPointerMove={() => setActive(i)}
                onClick={() => pick(i)}
                className={cx(
                  "flex h-8 cursor-pointer items-center justify-between gap-3 rounded-lg pr-2 pl-2.5 text-label-13 font-medium whitespace-nowrap transition-colors duration-150 select-none",
                  selected ? "text-[var(--fg)]" : "text-[var(--muted)]",
                  i === active && "bg-[var(--panel-2)] text-[var(--fg)]",
                )}
              >
                {t.label}
                {selected ? <Tick02Icon size={14} className="shrink-0" /> : <span className="size-3.5 shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
