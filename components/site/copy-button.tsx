"use client";

import { useState } from "react";
import { Check, Copy } from "./icons";
import { notifyCopy } from "./copy-toast";

/**
 * Outlined "Copy" button: label first, then the icon, so it reads as the place to copy from.
 * Every copy also shows a Burning toast at the top center (see copy-toast.tsx): `toast` is its
 * bold title and the gray line under it, saying what was copied.
 */
/**
 * Copy text that is still downloading. Safari only lets a page write to the clipboard during
 * the click itself, so the clipboard is handed the download as a promise and fills in when it
 * lands. Where that isn't supported, wait for the text, then write it (still within the click's
 * grace period in those browsers).
 */
async function writeLater(text: Promise<string>) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
    try {
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return;
    } catch {
      // fall through: plain text once it has arrived
    }
  }
  await navigator.clipboard.writeText(await text);
}

export function CopyButton({
  text,
  label = "Copy",
  toast = { title: "Copied", line: "Copied to clipboard." },
}: {
  /**
   * What to copy, or a function that reads it at click time: text that's only on the page, or
   * a download that starts on the click (a whole prompt, which the page doesn't carry).
   */
  text: string | (() => string | Promise<string>);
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
          if (typeof value === "string") await navigator.clipboard.writeText(value);
          else await writeLater(value);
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
