"use client";

// The header's "Sign in", which becomes the person's picture with a small menu (Account, Sign out).
// Both sit in one grid cell, so the room it takes is the same from the first paint and nothing jumps.
// The static page always shows "Sign in"; the picture swaps in once the browser knows who it is.

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import Link from "@/components/site/link";
import { signInPath, signOut } from "./actions";
import { Avatar } from "./avatar";
import { useArriving, useMe } from "./use-me";

/* Plain CSS, so a running pnpm dev picks it up. The menu comes in slow and leaves fast. */
const CSS = `
.acct { position: relative; display: inline-grid; align-items: center; justify-items: center; }
.acct > * { grid-area: 1 / 1; }
.acct-face { display: grid; place-items: center; border-radius: 50%; outline-offset: 2px; }
.acct-menu { position: absolute; grid-area: auto; top: calc(100% + 10px); right: 0; z-index: 50; min-width: 220px; max-width: 280px; padding: 6px;
  border-radius: 14px; background: var(--panel); box-shadow: var(--shadow-card); color: var(--fg);
  visibility: hidden; opacity: 0; transform: translateY(-6px);
  transition: opacity 130ms ease-in, transform 130ms ease-in, visibility 0s 130ms; }
.acct-menu[data-open] { visibility: visible; opacity: 1; transform: none;
  transition: opacity 320ms var(--ease-out), transform 420ms var(--ease-out), visibility 0s; }
.acct-who { padding: 8px 10px 10px; margin-bottom: 6px; border-bottom: 1px solid var(--line); overflow: hidden; }
.acct-who > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.acct-row { display: flex; align-items: center; width: 100%; min-height: 36px; padding: 0 10px; border-radius: 8px; text-align: left; color: var(--fg); }
@media (hover: hover) { .acct-row:hover { background: color-mix(in srgb, var(--fg) 6%, transparent); } }
@media (prefers-reduced-motion: reduce) { .acct-menu, .acct-menu[data-open] { transform: none; transition-duration: 100ms; } }
`;

/** `id` keeps the two copies on a page apart (the docs tab and the top bar). */
export function AccountButton({ id }: { id: string }) {
  const { status, me } = useMe();
  const arriving = useArriving();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLButtonElement>(null);
  const signedIn = status === "in";

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      face.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  async function leave() {
    setProblem(undefined);
    setLeaving(true);
    const message = await signOut();
    setLeaving(false);
    if (message) setProblem(message);
    else setOpen(false);
  }

  return (
    <span ref={root} className="acct">
      <style>{CSS}</style>
      <span style={{ visibility: signedIn || arriving ? "hidden" : undefined }}>
        <Button
          href="/signin"
          hierarchy="secondary"
          size="xs"
          onClick={(e) => {
            // A plain click comes back to this page afterwards. A new tab just opens sign-in.
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            router.push(location.pathname === "/signin" ? "/signin" : signInPath(location.pathname));
          }}
        >
          Sign in
        </Button>
      </span>
      {signedIn && (
        <>
          <button
            ref={face}
            type="button"
            className="acct-face press"
            aria-label="Your account"
            aria-expanded={open}
            aria-controls={`${id}-menu`}
            onClick={() => setOpen((o) => !o)}
          >
            <Avatar user={me.user} size={28} />
          </button>
          <div id={`${id}-menu`} className="acct-menu" data-open={open || undefined} inert={!open}>
            <div className="acct-who">
              <p className="text-label-14 font-medium">{me.user.name}</p>
              <p className="text-label-13 text-[var(--muted)]">{me.user.email}</p>
            </div>
            <Link href="/account" className="acct-row text-label-14" onClick={() => setOpen(false)}>
              Account
            </Link>
            <button type="button" className="acct-row text-label-14" onClick={leave} disabled={leaving}>
              {leaving ? "Signing out…" : "Sign out"}
            </button>
            <p role="status" className="text-copy-13 text-[var(--muted)]" style={problem ? { padding: "6px 10px" } : undefined}>
              {problem}
            </p>
          </div>
        </>
      )}
    </span>
  );
}
