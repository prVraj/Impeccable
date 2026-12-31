// The payment pages the Buy buttons open. The payment service takes the money and emails the key.
// scripts/pro-check.mjs checks the shape of the live links.

import type { PlanId } from "@/lib/pro";
import { SITE } from "@/lib/seo";

type Links = Readonly<Record<PlanId, string>>;

/**
 * The real payment links, copied from each product in the payment dashboard (not secret). Without a link
 * the button says "Coming soon", so nothing can be bought before it is ready.
 */
const LIVE: Links = {
  monthly: "https://checkout.dodopayments.com/buy/pdt_0Nv8tTdnCP1YsOXu1cJi9",
  lifetime: "https://checkout.dodopayments.com/buy/pdt_0Nv8tSXX3i35r37Ejj3t0",
};

/** The same with pretend money. Used only when NEXT_PUBLIC_PAYMENTS=test (`pnpm dev:pro` and the test site). */
const TEST: Links = {
  monthly: "https://test.checkout.dodopayments.com/buy/pdt_0NuCnXUrzW0AyOkHbnx9E",
  lifetime: "https://test.checkout.dodopayments.com/buy/pdt_0NuHAll1Zt0ESjsxFufdy",
};

const TESTING = process.env.NEXT_PUBLIC_PAYMENTS === "test";
/** The address the payment page returns to. Builds for another address set NEXT_PUBLIC_SITE. */
const HOME = (TESTING && process.env.NEXT_PUBLIC_SITE) || SITE.url;

/** Where the Buy button goes, or undefined when the plan isn't on sale. After paying, people land on /orders. */
export function buyLink(plan: PlanId): string | undefined {
  const link = (TESTING ? TEST : LIVE)[plan];
  if (!link) return undefined;
  const url = new URL(link);
  url.searchParams.set("quantity", "1");
  url.searchParams.set("redirect_url", `${HOME}/orders`);
  return url.href;
}

/**
 * The payment service's own page for buyers: they type their email and get a link to their receipts, their
 * key and Cancel. Copied from its dashboard (Customers, Share invite). Empty: /orders shows the email address only.
 */
export const ORDERS_LINK: string = "https://customer.dodopayments.com/login/bus_0NuBQ7iBJ6waZC8Mqh37Z";
