"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/link";
import { useRouter } from "next/navigation";
import { ArrowLeft01Icon } from "./hugeicons";

/**
 * The quiet "Back" at the top left of an item page (2026-12-03): only a chevron and
 * the word, in gray, turning dark on hover. It sits in the space above the title where the square
 * particles show, at the same height as the tab on the right.
 *
 * It goes back one page when the visitor came from somewhere on this site; someone who landed here
 * straight from a search or a shared link goes to `href` instead (the list the page belongs to).
 *
 * Phones and tablets only. From DESKTOP (64rem, where the sidebar is always there) up it is not just hidden
 * but taken out of the page, so nothing on the left of a desktop page can ever send someone back.
 */
const DESKTOP = "(min-width: 64rem)";
export function BackButton({ href }: { href: string }) {
  const router = useRouter();
  const desktop = useDesktop();
  if (desktop) return null;
  return (
    <Link
      href={href}
      onClick={(e) => {
        // Belt and braces: the screen may have grown since the last render.
        if (matchMedia(DESKTOP).matches) {
          e.preventDefault();
          return;
        }
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        let fromHere = false;
        try {
          fromHere = !!document.referrer && new URL(document.referrer).origin === location.origin;
        } catch {}
        if (fromHere && history.length > 1) {
          e.preventDefault();
          router.back();
        }
      }}
      className="docs-back inline-flex items-center gap-1 rounded-md text-label-14 font-semibold text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
    >
      <ArrowLeft01Icon size={16} />
      Back
    </Link>
  );
}

/** True once the screen is desktop width, and it follows the window as it is resized. */
function useDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}
