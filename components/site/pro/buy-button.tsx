"use client";

// The Buy button: a plain link to the plan's payment page (lib/buy.ts), in the same tab, so the browser's
// Back button returns here. No sign-in. Without a link it is a quiet "Coming soon".

import { Button } from "@/components/site/button";
import { buyLink } from "@/lib/buy";
import type { PlanId } from "@/lib/pro";
import { rememberPage } from "./key";

export function BuyButton({
  plan,
  label,
  hierarchy = "secondary",
  size = "lg",
  from,
}: {
  plan: PlanId;
  label: string;
  hierarchy?: "primary" | "secondary";
  size?: "md" | "lg";
  /** The Pro item or template this page is about, so /orders can lead back to it. */
  from?: string;
}) {
  const href = buyLink(plan);
  if (!href) {
    return (
      <Button hierarchy={hierarchy} size={size} disabled>
        Coming soon
      </Button>
    );
  }
  return (
    <Button href={href} target="_self" hierarchy={hierarchy} size={size} onClick={() => rememberPage(from)}>
      {label}
    </Button>
  );
}
