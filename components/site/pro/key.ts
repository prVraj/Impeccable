"use client";

// The Pro key on this device: what it opens, and the calls that change it. The only place pages talk to
// /api/key (worker/api/key.ts). The key itself sits in a cookie page code can't read; the browser only
// remembers "there is one", so visitors without a key never cause a call.

import { useEffect, useSyncExternalStore } from "react";
import { countOf, isPro, kindOf, slugForFile, zipPath, type Kind, type Limits, type PlanId } from "@/lib/pro";

export type KeyState =
  /** `checking`: there is a key here and we're asking what it opens. `off`: it stopped. `down`: can't tell right now. */
  | { status: "none" | "checking" | "off" | "down" }
  | { status: "on"; plan: PlanId; limit: Limits | null; opened: string[]; next: string | null };

export type Failure = { code: string; error: string };

const HINT = "iu-pro";
const NONE: KeyState = { status: "none" };
const CHECKING: KeyState = { status: "checking" };
let state: KeyState = CHECKING;
let asked: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: KeyState) {
  state = next;
  listeners.forEach((l) => l());
}
function remember(on: boolean) {
  try {
    if (on) localStorage.setItem(HINT, "1");
    else localStorage.removeItem(HINT);
  } catch {}
}

async function call(method: string, path = "", body?: object): Promise<{ ok: true; data: Record<string, unknown> } | ({ ok: false } & Failure)> {
  const LOST: Failure = { code: "network", error: "That didn’t reach us. Check your connection and try again." };
  try {
    const r = await fetch(`/api/key${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    if (r.ok && data) return { ok: true, data };
    if (typeof data?.code === "string" && typeof data.error === "string") return { ok: false, code: data.code, error: data.error };
    return { ok: false, ...LOST };
  } catch {
    return { ok: false, ...LOST };
  }
}

const accept = (data: Record<string, unknown>) => {
  remember(true);
  set({ status: "on", ...(data as { plan: PlanId; limit: Limits | null; opened: string[]; next: string | null }) });
};
/** A failed call also says how the key is doing. */
const reject = ({ code }: Failure) => {
  if (code === "none") {
    remember(false);
    set(NONE);
  } else if (code === "off") set({ status: "off" });
  else if (state.status === "checking") set({ status: "down" });
};

/** Asks what the key opens, once per page load. `again` asks anew, like after a file refused to open. */
export function readKey(again = false) {
  if (asked && !again) return asked;
  let hint = false;
  try {
    hint = !!localStorage.getItem(HINT);
  } catch {}
  if (!hint && !again) {
    set(NONE);
    return (asked = Promise.resolve());
  }
  return (asked = call("GET").then((r) => (r.ok ? accept(r.data) : reject(r))));
}

/** Puts a key on this device. `move` takes it off the device that had it longest. */
export async function applyKey(key: string, move = false): Promise<Failure | null> {
  const r = await call("POST", "", { key: key.trim(), move });
  if (r.ok) return accept(r.data), null;
  return r;
}

/** Opens one more item or template. On Monthly it counts once a month. */
export async function openItem(item: string): Promise<Failure | null> {
  const r = await call("POST", "/open", { item });
  if (r.ok) return accept(r.data), null;
  reject(r);
  if (r.code === "limit") await readKey(true);
  return r;
}

export async function removeKey(): Promise<Failure | null> {
  const r = await call("DELETE");
  if (!r.ok) return r;
  remember(false);
  set(NONE);
  return null;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useKey(): KeyState {
  const now = useSyncExternalStore(subscribe, () => state, () => CHECKING);
  useEffect(() => void readKey(), []);
  return now;
}

/** Can this key open this item right now, without counting anything? */
export const isOpen = (key: KeyState, item: string) => key.status === "on" && (key.limit === null || key.opened.includes(item));

/** How many more of this kind a Monthly key opens before its month ends. null: no limit. */
export const left = (key: KeyState, kind: Kind) =>
  key.status !== "on" || key.limit === null ? null : Math.max(0, key.limit[kind] - countOf(kind, key.opened));

/** The words for a Monthly key and this item: "It counts as 1 of your 8 items this month..." */
export function monthWords(key: KeyState, item: string) {
  const kind = kindOf(item);
  const all = key.status === "on" && key.limit ? key.limit[kind] : 0;
  return {
    counts: `It counts as 1 of your ${all} ${kind} this month. You have ${left(key, kind)} left`,
    used: `You used your ${all} ${kind} for this month. The next ${all} open on ${nextDay(key)}. Lifetime has no limit.`,
  };
}

/** "23 January", the day a Monthly key's count starts again. */
export const nextDay = (key: KeyState) =>
  key.status === "on" && key.next ? new Date(key.next).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";

/** The item a paid file belongs to. undefined for free files. */
export const itemOf = (src: string | undefined) => (src?.startsWith("/pro/") ? slugForFile(src) : undefined);

export function download(template: string) {
  const a = document.createElement("a");
  a.href = zipPath(template);
  a.download = "";
  document.body.append(a);
  a.click();
  a.remove();
}

/* The pop-up (pro-dialog.tsx) is on every page. Anything can ask for it. */
export const ASK_EVENT = "impeccable:pro";
export type Ask = { item?: string; name?: string };
export function askForPro(ask: Ask = {}) {
  window.dispatchEvent(new CustomEvent<Ask>(ASK_EVENT, { detail: ask }));
}

/* The page someone was on when they went to pay, so /orders can lead them back to it. */
const BACK = "iu-pro-back";
export function rememberPage(name?: string) {
  try {
    sessionStorage.setItem(BACK, JSON.stringify({ path: location.pathname, name }));
  } catch {}
}
export function pageBefore(): { path: string; name: string } | null {
  try {
    const { path, name } = JSON.parse(sessionStorage.getItem(BACK) ?? "null") ?? {};
    const slug = typeof path === "string" ? path.match(/^\/(?:docs|templates)\/([a-z0-9-]+)$/)?.[1] : undefined;
    return slug && isPro(slug) && typeof name === "string" ? { path, name } : null;
  } catch {
    return null;
  }
}
