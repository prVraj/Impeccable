"use client";

// Who is signed in, and what they bought. The only place pages ask. Signed-out visitors never reach
// the backend: /api/me is called only when the small iu_in cookie is there (set at sign-in). One
// call per page load, shared by everything on the page.

import { useEffect, useSyncExternalStore } from "react";

export type Purchase = {
  /** "pro" for the membership, a template's slug for a template. */
  product: string;
  kind: "membership" | "template";
  status: "active" | "canceled" | "past_due";
  interval: "month" | "year" | null;
  /** When the paid period ends (memberships). */
  periodEnd: string | null;
  /** True while it unlocks what it paid for. */
  open: boolean;
};

export type Me = {
  user: { name: string; email: string; image: string | null; githubUsername: string | null };
  entitlements: Purchase[];
};

/** "loading" is also what the static page shows: pages draw it like "out", so nothing jumps. */
export type MeState = { status: "loading" | "out" | "error"; me: null } | { status: "in"; me: Me };

const LOADING: MeState = { status: "loading", me: null };
let state: MeState = LOADING;
let asking: Promise<MeState> | null = null;
const listeners = new Set<() => void>();

function set(next: MeState) {
  state = next;
  for (const l of listeners) l();
  return next;
}

/** Asks again (after a purchase, for example). Signed out: answers without any request. */
export function refreshMe(): Promise<MeState> {
  if (!/(?:^|; )iu_in=1/.test(document.cookie)) return Promise.resolve(set({ status: "out", me: null }));
  asking ??= fetch("/api/me", { cache: "no-store" })
    .then(async (r): Promise<MeState> => {
      if (r.ok) return { status: "in", me: (await r.json()) as Me };
      return { status: r.status === 401 ? "out" : "error", me: null };
    })
    .catch((): MeState => ({ status: "error", me: null }))
    .then((next) => {
      asking = null;
      // A hiccup while we already know them keeps what we know.
      return next.status === "error" && state.status === "in" ? state : set(next);
    });
  return asking;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useMe(): MeState {
  const now = useSyncExternalStore(subscribe, () => state, () => LOADING);
  useEffect(() => {
    if (state.status === "loading") void refreshMe();
  }, []);
  return now;
}
