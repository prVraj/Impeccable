"use client";

// What a Pro item shows in place of its code or prompts until someone's membership opens them: a short
// note with Sign in or Get Pro. The real lock is in the backend (worker/pro/access.ts); this is only
// the sign on the door. Used by the code tabs (components/site/tabs.tsx).

import { Button } from "@/components/site/button";
import { PRO_ITEMS } from "@/lib/pro";
import { signInPath } from "./actions";
import { useArriving, useMe, useMember } from "./use-me";

/** Files only members can open live under /pro. */
export const isProFile = (src: string | undefined) => !!src?.startsWith("/pro/");

/** True while this file should show the note instead of loading. */
export function useLocked(src: string | undefined) {
  const member = useMember();
  return isProFile(src) && !member;
}

export function ProNote({ what }: { what: string }) {
  const { status } = useMe();
  const arriving = useArriving();
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 text-center font-sans"
      style={{ minHeight: 220, visibility: arriving ? "hidden" : undefined }}
    >
      <p className="max-w-prose text-copy-14 text-pretty text-[var(--muted)]">
        <strong className="font-medium text-[var(--fg)]">This is a Pro item.</strong> The preview is open to everyone. {what} comes
        with Pro.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* Pro isn't on sale until the first Pro item exists (lib/pro.ts). */}
        {PRO_ITEMS.length ? <Button href="/pricing">Get Pro</Button> : null}
        {status === "in" ? null : (
          <Button
            href="/signin"
            hierarchy="secondary"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              location.assign(signInPath(location.pathname));
            }}
          >
            Sign in
          </Button>
        )}
      </div>
    </div>
  );
}
