"use client";

// The Buy button for a Pro template or the membership. Signed out: goes to sign-in and comes back.
// Signed in: goes to the payment page. Already bought: downloads the template, or opens the account.
// Its width is the same in every state and its message has its own place, so nothing on the page moves.

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import { MEMBERSHIP, templateZip } from "@/lib/pro";
import { signInPath, startCheckout } from "./actions";
import { useMe } from "./use-me";

type Look = { hierarchy?: "primary" | "secondary"; size?: "md" | "lg"; align?: "left" | "right" };

/** `back` is the page it sits on: where sign-in returns to. `interval`: how often the membership is paid. */
export function BuyButton({
  product,
  interval = "month",
  label: words,
  back,
  hierarchy = "secondary",
  size = "lg",
  align = "right",
}: { product: string; interval?: "month" | "year"; label: string; back: string } & Look) {
  const { status, me } = useMe();
  const [busy, setBusy] = useState(false);
  const going = useRef(false); // stops a second click that lands before the button turns off
  const [problem, setProblem] = useState<string>();
  const membership = product === MEMBERSHIP;
  const owned = !!me?.entitlements.some((e) => e.product === product && e.open);

  // Coming back with the browser's Back button shows the page as it was left: wake the button up.
  useEffect(() => {
    const wake = () => {
      going.current = false;
      setBusy(false);
    };
    window.addEventListener("pageshow", wake);
    return () => window.removeEventListener("pageshow", wake);
  }, []);

  async function buy() {
    if (going.current) return;
    going.current = true;
    setProblem(undefined);
    setBusy(true);
    if (status === "out") {
      location.assign(signInPath(back));
      return;
    }
    const message = await startCheckout(membership ? { product: "pro", interval } : { product }, back);
    if (message) {
      setProblem(message);
      going.current = false;
      setBusy(false);
    }
  }

  const label = (
    <span style={{ display: "inline-grid", justifyItems: "center" }}>
      {/* All labels share one spot: the widest sets the width, only one shows. */}
      {[words, membership ? "You have Pro" : "Download", "Opening…"].map((text, i) => {
        const on = i === (busy ? 2 : owned ? 1 : 0);
        return (
          <span key={text} aria-hidden={!on || undefined} style={{ gridArea: "1 / 1", visibility: on ? "visible" : "hidden" }}>
            {text}
          </span>
        );
      })}
    </span>
  );

  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      {owned && !busy ? (
        membership ? (
          <Button href="/account" hierarchy={hierarchy} size={size}>
            {label}
          </Button>
        ) : (
          <Button href={templateZip(product)} download hierarchy={hierarchy} size={size}>
            {label}
          </Button>
        )
      ) : (
        <Button onClick={buy} disabled={busy} aria-busy={busy || undefined} hierarchy={hierarchy} size={size}>
          {label}
        </Button>
      )}
      <span
        role="status"
        className="text-copy-13 text-[var(--muted)]"
        style={{ position: "absolute", top: "calc(100% + 8px)", [align]: 0, width: "min(260px, 70vw)", textAlign: align, textWrap: "pretty" }}
      >
        {problem}
      </span>
    </span>
  );
}
