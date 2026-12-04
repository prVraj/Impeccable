"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { Html } from "./html";

/**
 * One tab of a code panel. Either:
 * - `body`: what it shows, sent with the page. `copy` is what Copy puts on the clipboard;
 *   leave it out when it's the same as the shown text (a prompt), and Copy reads the text
 *   off the page, so the page doesn't carry it twice.
 * - `src`: a /code/<file>.json file (app/code/[file]/route.ts), fetched only when the tab
 *   is opened. Used for component source files: they're the heaviest part of a docs page
 *   and most visitors never open Code, so they don't ride along with every page and
 *   every prefetch (2026-12-04).
 */
export type Tab = { id: string; label: string } & ({ body: ReactNode; copy?: string } | { src: string });

type CodeFile = { html: string; code: string };
const files = new Map<string, Promise<CodeFile>>();

/** Start fetching a code file (if it isn't already). Safe to call as often as you like. */
export function preloadCode(src: string) {
  let p = files.get(src);
  if (!p) {
    p = fetch(src).then((r) => (r.ok ? (r.json() as Promise<CodeFile>) : Promise.reject(r.status)));
    p.catch(() => files.delete(src)); // a failed fetch can be tried again
    files.set(src, p);
  }
  return p;
}

function useCode(src: string | undefined) {
  const [state, setState] = useState<{ src: string; file?: CodeFile; failed?: boolean } | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    preloadCode(src).then(
      (file) => live && setState({ src, file }),
      () => live && setState({ src, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [src]);
  return state?.src === src ? state : null;
}

/** Tabbed code panel with a copy button for the active tab. */
export function Tabs({ tabs, maxHeight = "28rem" }: { tabs: Tab[]; maxHeight?: string }) {
  const [active, setActive] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  const src = "src" in tab ? tab.src : undefined;
  const loaded = useCode(src);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Hovering another file's tab starts its download, so the switch feels instant.
  const warm = (t: Tab) => "src" in t && preloadCode(t.src);

  const copy = src
    ? (loaded?.file?.code ?? "")
    : "copy" in tab && tab.copy !== undefined
      ? tab.copy
      : () => bodyRef.current?.textContent ?? "";

  return (
    <div className="card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)]/60 px-2 py-1.5">
        <div className="-m-px flex min-w-0 gap-0.5 overflow-x-auto p-px" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === active}
              onClick={() => setActive(t.id)}
              onPointerEnter={() => warm(t)}
              onFocus={() => warm(t)}
              className={cx(
                "h-7 shrink-0 rounded-md px-2.5 text-label-12 font-semibold transition-colors",
                t.id === active
                  ? "bg-[var(--panel)] text-[var(--fg)] shadow-[0_0_0_1px_var(--line)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton text={copy} toast={copyToast(tab.label)} />
      </div>
      {/* tabIndex: keyboard users can focus the box and scroll it with the arrow keys.
          A file still on its way keeps the box at full height, so nothing below jumps. */}
      <div
        ref={bodyRef}
        tabIndex={0}
        aria-busy={src && !loaded ? true : undefined}
        className="overflow-auto p-4 text-code-13"
        style={{ maxHeight, minHeight: src && !loaded?.file ? maxHeight : undefined }}
      >
        {"body" in tab ? (
          tab.body
        ) : loaded?.file ? (
          <Html html={loaded.file.html} />
        ) : loaded?.failed ? (
          <p className="text-copy-14 text-[var(--muted)]">This file didn&apos;t load. Check your connection and open Code again.</p>
        ) : null}
      </div>
    </div>
  );
}

/** What the copy toast says for a tab: a prompt, a file of code, or anything else by its name. */
function copyToast(label: string) {
  if (/prompt$/i.test(label)) return { title: "Prompt copied", line: `${label} copied to clipboard. Paste it into your AI tool.` };
  if (/[./]/.test(label)) return { title: "Code copied", line: `${label} copied to clipboard.` };
  return { title: "Copied", line: `${label} copied to clipboard.` };
}
