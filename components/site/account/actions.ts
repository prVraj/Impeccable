"use client";

// What buttons do: go to the payment page, or to the billing page. Each asks our backend for an
// address and then goes there. They return a short message to show when something went wrong, and
// nothing when the browser is on its way.

/** The sign-in page, coming back to `next` afterwards. */
export const signInPath = (next: string) => `/signin?next=${encodeURIComponent(next)}`;

async function go(path: string, body: object | undefined, back: string): Promise<string | undefined> {
  let response: Response;
  let reply: { url?: string; error?: string } = {};
  try {
    response = await fetch(path, {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    reply = await response.json().catch(() => ({}));
  } catch {
    return "No connection. Check your internet and try again.";
  }
  if (response.status === 401) {
    location.assign(signInPath(back));
    return;
  }
  if (!response.ok || !reply.url) return reply.error ?? "Something went wrong. Please try again.";
  location.assign(reply.url);
}

/** Opens the payment page for the membership or one template. `back` is where sign-in returns to. */
export const startCheckout = (
  order: { product: "pro"; interval: "month" | "year" } | { product: string; interval?: undefined },
  back: string,
) => go("/api/checkout", order, back);

/** Opens the billing page: change card, cancel, invoices. */
export const openPortal = () => go("/api/portal", undefined, "/account");
