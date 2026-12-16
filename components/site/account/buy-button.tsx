"use client";

// The Buy button on a Pro template's page. Signed out: goes to sign-in and comes back. Signed in: goes
// to the payment page. Already bought: downloads the template. Its width is the same in every state
// and its message floats under it, so nothing on the page moves.

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import { templateZip } from "@/lib/pro";
import { signInPath, startCheckout } from "./actions";
import { useMe } from "./use-me";

export function BuyButton({ product, name }: { product: string; name: string }) {
  const { status, me } = useMe();
  const [busy, setBusy] = useState(false);
  const going = useRef(false); // stops a second click that lands before the button turns off
  const [problem, setProblem] = useState<string>();
  const page = `/templates/${product}`;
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
      location.assign(signInPath(page));
      return;
    }
    const message = await startCheckout({ product }, page);
    if (message) {
      setProblem(message);
      going.current = false;
      setBusy(false);
    }
  }

  const label = (
    <span style={{ display: "inline-grid", justifyItems: "center" }}>
      {/* All labels share one spot: the widest sets the width, only one shows. */}
      {[`Buy ${name}`, "Download", "Opening…"].map((text, i) => {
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
        <Button href={templateZip(product)} download hierarchy="secondary" size="lg">
          {label}
        </Button>
      ) : (
        <Button onClick={buy} disabled={busy} aria-busy={busy || undefined} hierarchy="secondary" size="lg">
          {label}
        </Button>
      )}
      <span
        role="status"
        className="text-copy-13 text-[var(--muted)]"
        style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: "min(260px, 70vw)", textAlign: "right", textWrap: "pretty" }}
      >
        {problem}
      </span>
    </span>
  );
}
