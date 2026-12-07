"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { BurningToaster, toast } from "@/items/burning-toast/burning-toast";

/**
 * Site chrome (2026-12-03): every copy on the site says so with a Burning toast at the top center,
 * like "Command copied / Install command for npm copied to clipboard." It uses the library's own
 * Burning toast on a toaster of its own ("copy"), so the docs demos and the home TV keep theirs.
 *
 * Timing follows the house rule: it comes in slow and calm (drops a little and comes into focus),
 * and leaves fast (a short burn). Only one shows at a time: a new copy takes the old one's place.
 *
 * Call notifyCopy(title, line) from any copy button. A plain Cmd+C / Ctrl+C on selected text says
 * "Text copied" on its own.
 *
 * Not on template previews (/templates/<name>/preview): those are someone else's landing page,
 * so copying there stays silent (user, 2026-12-07).
 */

const ID = "copy";
let last: string | number | undefined;

export function notifyCopy(title: string, line?: string) {
  if (last !== undefined) toast.dismiss(last);
  last = toast(title, { description: line, toaster: ID, icon: <CheckIcon /> });
}

/** Short and readable: the first words of what was copied, in curly quotes. */
function snippet(text: string) {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > 44 ? `${one.slice(0, 42).trimEnd()}…` : one;
}

export function CopyToaster() {
  const template = /^\/templates\/[^/]+\/preview\/?$/.test(usePathname() ?? "");

  // Copying selected text with the keyboard or the right-click menu.
  useEffect(() => {
    if (template) return;
    const onCopy = () => {
      const text = window.getSelection()?.toString() ?? "";
      if (!text.trim()) return;
      notifyCopy("Text copied", `“${snippet(text)}” copied to clipboard.`);
    };
    document.addEventListener("copy", onCopy);
    return () => document.removeEventListener("copy", onCopy);
  }, [template]);

  if (template) return null;
  return (
    <>
      <style>{CSS}</style>
      <BurningToaster
        id={ID}
        className="copy-toaster"
        position="bottom-center"
        visibleToasts={1}
        duration={3200}
        burnDuration={700}
        radius="calc(var(--radius-lg) * 2)"
        colors={{ surface: "var(--panel)", text: "var(--fg)", muted: "var(--muted)", border: "var(--line)" }}
        style={{ top: 0, bottom: "auto" }}
      />
    </>
  );
}

/* The toaster is built for the bottom of the screen; these rules move it to the top center and give it
   the calm entrance. !important only where the toaster sets the value inline. */
const CSS = `
.copy-toaster .ibt-list { top: calc(16px + env(safe-area-inset-top, 0px)) !important; bottom: auto !important; }
@media (min-width: 600px) { .copy-toaster .ibt-list { width: 380px !important; } }
.copy-toaster .ibt-item { top: 0; bottom: auto; transform: none !important; transition: opacity 260ms cubic-bezier(0.4, 0, 1, 1) !important; }
.copy-toaster .ibt-drag { animation: copy-toast-in 760ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }
@keyframes copy-toast-in {
  0% { opacity: 0; transform: translateY(-14px) scale(0.96); filter: blur(6px); }
  60% { opacity: 1; filter: blur(0); }
  100% { opacity: 1; transform: none; filter: none; }
}
.copy-toaster .ibt-card { box-shadow: 0 0 0 1px var(--ibt-border), 0 2px 6px -2px rgba(10,10,10,.06), 0 16px 40px -12px rgba(10,10,10,.18); }
.dark .copy-toaster .ibt-card { box-shadow: 0 0 0 1px var(--ibt-border), 0 16px 40px -12px rgba(0,0,0,.7); }
.copy-toaster .ibt-body { padding: 14px 12px 14px 16px; }
.copy-toaster .ibt-icon { color: var(--accent); }
/* Site type tokens (docs/TYPOGRAPHY.md): a bold Label 16 title over a gray Copy 14 line. */
.copy-toaster .ibt-title { font-size: var(--text-label-16, 16px); line-height: var(--text-label-16--line-height, 20px); font-weight: 600; letter-spacing: 0.01em; }
.copy-toaster .ibt-desc { margin-top: 4px; font-size: var(--text-copy-14, 14px); line-height: var(--text-copy-14--line-height, 20px); letter-spacing: 0.01em; }
.copy-toaster .ibt-icon { height: 20px; }
/* No close button at rest, like the reference: it shows on hover or keyboard focus. Swipe or wait on phones. */
.copy-toaster .ibt-close { opacity: 0; transition: opacity 200ms, background-color .15s, color .15s; }
.copy-toaster .ibt-close:focus-visible { opacity: 1; }
@media (hover: hover) { .copy-toaster .ibt-card:hover .ibt-close { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .copy-toaster .ibt-drag { animation-duration: 1ms; } }
`;

/** A filled check in a circle: Hugeicons' checkmark-circle-02 outline, filled with the brand color. */
function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" fill="currentColor" />
      <path d="M8 12.5L10.5 15L16 9" fill="none" stroke="var(--panel)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
