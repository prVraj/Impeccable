"use client";

import { useState } from "react";
import { Check, Copy } from "./icons";
import { notifyCopy } from "./copy-toast";

/**
 * Outlined "Copy" button: label first, then the icon, so it reads as the place to copy from.
 * Every copy also shows a Burning toast at the top center (see copy-toast.tsx): `toast` is its
 * bold title and the gray line under it, saying what was copied.
 */
export function CopyButton({
  text,
  label = "Copy",
  toast = { title: "Copied", line: "Copied to clipboard." },
}: {
  /** What to copy, or a function that reads it at click time (for text that's only on the page). */
  text: string | (() => string);
  label?: string;
  toast?: { title: string; line: string };
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : label}
      onClick={async () => {
        const value = typeof text === "function" ? text() : text;
        if (!value) return; // nothing to copy yet (a file still loading)
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          notifyCopy(toast.title, toast.line);
          setTimeout(() => setDone(false), 1400);
        } catch {}
      }}
      className="press inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-[var(--line)] bg-transparent px-2.5 text-label-12 font-medium text-[var(--muted)] transition-colors hover:border-[var(--faint)] hover:text-[var(--fg)]"
    >
      {/* Both words share one spot so the button doesn't change width. */}
      <span className="grid">
        <span className={`col-start-1 row-start-1 transition-opacity duration-200 ${done ? "opacity-0" : ""}`}>{label}</span>
        <span className={`col-start-1 row-start-1 transition-opacity duration-200 ${done ? "" : "opacity-0"}`} aria-hidden="true">
          Copied
        </span>
      </span>
      <span className="relative size-3.5">
        <Copy className={`absolute inset-0 size-3.5 transition-[opacity,filter,scale] duration-200 ${done ? "scale-75 opacity-0 blur-[2px]" : ""}`} />
        <Check className={`absolute inset-0 size-3.5 transition-[opacity,filter,scale] duration-200 ${done ? "" : "scale-75 opacity-0 blur-[2px]"}`} />
      </span>
    </button>
  );
}
