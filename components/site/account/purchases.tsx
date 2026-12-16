"use client";

// The purchases on /account: the membership with its dates, each template with its download, and the
// way to the billing page. Also where people land after paying: the payment notice can take a few
// seconds, so it keeps asking /api/me until the purchase shows up. Landing here gives nothing itself.

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import { MEMBERSHIP, templateZip } from "@/lib/pro";
import { openPortal, signInPath } from "./actions";
import { refreshMe, useMe, type Purchase } from "./use-me";

const EVERY_MS = 2000;
const TRIES = 30; // one minute

const day = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" }) : "";

function line(p: Purchase) {
  if (p.kind === "template") return "Yours to keep, with updates.";
  if (p.status === "past_due") {
    return p.open
      ? `Your last payment didn't go through. Update your card by ${day(p.periodEnd)} to keep Pro.`
      : "Your last payment didn't go through, so Pro is locked. Update your card to open it again.";
  }
  if (p.status === "canceled") return `Canceled. Pro stays open until ${day(p.periodEnd)}.`;
  return `${p.interval === "year" ? "Yearly" : "Monthly"}. Renews on ${day(p.periodEnd)}.`;
}

type Waiting = { product: string; state: "waiting" | "here" | "slow" | "failed" };

/** `names`: what each template is called, by its slug. */
export function Purchases({ names }: { names: Record<string, string> }) {
  const { status, me } = useMe();
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const arrival = useRef<URLSearchParams | null>(null);
  const called = (product: string) => (product === MEMBERSHIP ? "Pro membership" : `${names[product] ?? product} template`);

  // Back from the payment page: ?checkout=<product>, plus the service's own notes (one is an email).
  useEffect(() => {
    const query = (arrival.current ??= new URLSearchParams(location.search));
    const product = query.get("checkout");
    if (!product || (product !== MEMBERSHIP && !names[product])) return;
    history.replaceState(history.state, "", location.pathname); // the email doesn't stay in the address
    if (/fail|cancel/.test(query.get("status") ?? "")) {
      setWaiting({ product, state: "failed" });
      return;
    }
    setWaiting({ product, state: "waiting" });
    let timer = 0;
    let tries = 0;
    const ask = async () => {
      const now = await refreshMe();
      if (now.me?.entitlements.some((e) => e.product === product && e.open)) setWaiting({ product, state: "here" });
      else if (now.status === "out") setWaiting(null);
      else if (++tries >= TRIES) setWaiting({ product, state: "slow" });
      else timer = window.setTimeout(ask, EVERY_MS);
    };
    void ask();
    return () => window.clearTimeout(timer);
  }, [names]);

  useEffect(() => {
    const wake = () => setBusy(false);
    window.addEventListener("pageshow", wake);
    return () => window.removeEventListener("pageshow", wake);
  }, []);

  async function billing() {
    setProblem(undefined);
    setBusy(true);
    const message = await openPortal();
    if (message) {
      setProblem(message);
      setBusy(false);
    }
  }

  if (status === "loading") return <p className="text-copy-16 text-[var(--muted)]">Loading your account…</p>;
  if (status === "out") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-copy-16 text-[var(--muted)]">Sign in to see what you bought.</p>
        <Button href={signInPath("/account")}>Sign in</Button>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-copy-16 text-[var(--muted)]">Your account didn&apos;t load. Check your connection and try again.</p>
        <Button hierarchy="secondary" onClick={() => void refreshMe()}>
          Try again
        </Button>
      </div>
    );
  }

  const bought = me!.entitlements;
  return (
    <div className="flex flex-col gap-8">
      <p className="text-copy-16 text-[var(--muted)]">Signed in as {me!.user.email}.</p>

      {waiting ? (
        <p role="status" className="text-copy-16 text-pretty text-[var(--fg)]">
          {waiting.state === "waiting" && `Waiting for your payment to arrive. ${called(waiting.product)} opens here in a moment…`}
          {waiting.state === "here" && `Thank you! ${called(waiting.product)} is yours.`}
          {waiting.state === "slow" && "Your payment is taking longer than usual. If you paid, it will show up here by itself: come back in a few minutes."}
          {waiting.state === "failed" && "The payment didn't go through, so nothing was bought."}
        </p>
      ) : null}

      <section aria-labelledby="bought">
        <h2 id="bought" className="text-heading-24">
          What you bought
        </h2>
        {bought.length ? (
          <ul className="mt-4 flex flex-col">
            {bought.map((p, i) => (
              <li
                key={`${p.product}-${i}`}
                className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)]"
                style={{ paddingBlock: 20 }}
              >
                <div className="min-w-0">
                  <h3 className="text-heading-16">{called(p.product)}</h3>
                  <p className="mt-1 text-copy-14 text-pretty text-[var(--muted)]">{line(p)}</p>
                </div>
                {p.kind === "template" && p.open ? (
                  <Button href={templateZip(p.product)} download hierarchy="secondary">
                    Download
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-copy-16 text-[var(--muted)]">Nothing yet.</p>
        )}
      </section>

      {bought.length ? (
        <div className="flex flex-col items-start gap-2">
          <Button hierarchy="secondary" onClick={billing} loading={busy} loadingText="Opening…">
            Manage billing
          </Button>
          <p role="status" className="text-copy-14 text-pretty text-[var(--muted)]">
            {problem ?? "Change your card, cancel, or get invoices."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
