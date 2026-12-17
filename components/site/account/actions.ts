"use client";

// What buttons do: sign in and out, go to the payment or billing page, save the GitHub username, delete
// the account. Screens only call these, so a new design never has to touch them. Each returns a short
// message to show when something went wrong, and nothing when it worked.

import { refreshMe } from "./use-me";

const OFFLINE = "No connection. Check your internet and try again.";
const ODD = "Something went wrong. Please try again.";

/** Asks the backend. Never throws: no connection comes back as status 0. */
async function ask(method: string, path: string, body?: object) {
  try {
    const r = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const reply = (await r.json().catch(() => null)) as { url?: string; error?: string; message?: string } | null;
    return { ok: r.ok, status: r.status, url: reply?.url, problem: r.ok ? undefined : (reply?.error ?? ODD) };
  } catch {
    return { ok: false, status: 0, url: undefined, problem: OFFLINE };
  }
}

/** The sign-in page, coming back to `next` afterwards. */
export const signInPath = (next: string) => `/signin?next=${encodeURIComponent(next)}`;

/** Where sign-in may send someone: a page of this site, or the account page when the address is odd. */
export function safeNext(next: string | null): string {
  try {
    const url = new URL(next ?? "", location.origin);
    if (next?.startsWith("/") && url.origin === location.origin && !/^\/(signin|api|pro)(\/|$)/.test(url.pathname)) {
      return url.pathname;
    }
  } catch {
    // Not an address at all.
  }
  return "/account";
}

/** Goes to Google or GitHub, then back to `next`. A failed try comes back to /signin?error=... */
export async function signIn(provider: "google" | "github", next: string): Promise<string | undefined> {
  const { url, problem, status } = await ask("POST", "/api/auth/sign-in/social", {
    provider,
    callbackURL: next,
    errorCallbackURL: signInPath(next),
  });
  if (!url) return status === 429 ? "Too many tries. Wait a minute." : (problem ?? ODD);
  location.assign(url);
}

export async function signOut(): Promise<string | undefined> {
  const { ok, problem } = await ask("POST", "/api/auth/sign-out", {});
  if (!ok) return problem;
  await refreshMe(); // the reply cleared the flag, so this answers "out" without a request
}

/** Saves the name used for template repo invites. Empty clears it. */
export async function saveGithubUsername(username: string): Promise<string | undefined> {
  const { ok, problem } = await ask("POST", "/api/account/github-username", { username });
  if (!ok) return problem;
  await refreshMe();
}

/** Cancels any membership, then deletes the account for good and signs out. */
export async function deleteAccount(): Promise<string | undefined> {
  const { ok, problem } = await ask("DELETE", "/api/account");
  if (!ok) return problem;
  await refreshMe();
}

async function go(path: string, body: object | undefined, back: string): Promise<string | undefined> {
  const { url, status, problem } = await ask("POST", path, body);
  if (status === 401) {
    location.assign(signInPath(back));
    return;
  }
  if (!url) return problem ?? ODD;
  location.assign(url);
}

/** Opens the payment page for the membership or one template. `back` is where sign-in returns to. */
export const startCheckout = (
  order: { product: "pro"; interval: "month" | "year" } | { product: string; interval?: undefined },
  back: string,
) => go("/api/checkout", order, back);

/** Opens the billing page: change card, cancel, invoices. */
export const openPortal = () => go("/api/portal", undefined, "/account");
