"use client";

// The top of /orders. The payment page comes back here with the result in the address, and often the new
// key too: then the key is put to work at once. The address also carries the buyer's email, so it is
// cleaned first. Without any of that, it is the page to paste a key, or to see what this device's key does.
// Nothing here opens a file: only the backend does, after it has checked the key.

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import Link from "@/components/site/link";
import { countOf, kindOf, PLANS, type Kind } from "@/lib/pro";
import { applyKey, left, nextDay, pageBefore, removeKey, useKey, type Failure } from "./key";
import { KeyForm } from "./key-form";

const COUNTS: [Kind, string][] = [
  ["items", "Items this month"],
  ["templates", "Templates this month"],
];

type Result = "none" | "paid" | "waiting" | "failed";

const WORDS: Record<Result, [title: string, text: string]> = {
  none: ["Your key", "Your key opens Pro on this site. It is in the email you got after paying. No account, no password."],
  paid: ["Thank you", "Your payment went through. Your key is on its way to your email."],
  waiting: ["Almost there", "Your payment is still being checked. Your key comes by email as soon as it’s done."],
  failed: ["The payment didn’t go through", "Nothing was bought. Try again, or use another card."],
};

const RESULTS: Record<string, Result> = {
  succeeded: "paid",
  active: "paid",
  processing: "waiting",
  pending: "waiting",
  failed: "failed",
  cancelled: "failed",
};

export function KeyPanel() {
  const key = useKey();
  const [result, setResult] = useState<Result>("none");
  const [fresh, setFresh] = useState<{ key: string; problem: Failure | null } | null>(null);
  const [trying, setTrying] = useState(false);
  const [back, setBack] = useState<{ path: string; name: string } | null>(null);
  const [failed, setFailed] = useState<Failure | null>(null);
  const read = useRef(false);

  useEffect(() => {
    if (read.current) return;
    read.current = true;
    setBack(pageBefore());
    if (!location.search) return;
    const params = new URLSearchParams(location.search);
    const status = params.get("status") ?? "";
    const came = Object.hasOwn(RESULTS, status) ? RESULTS[status] : "none";
    history.replaceState(history.state, "", location.pathname);
    setResult(came);
    const bought = params.get("license_key")?.split(",")[0]?.trim();
    if (!bought || came !== "paid") return;
    // Used by itself only when coming straight from the payment page, so a link someone sends can't put
    // their key on your device. Otherwise it waits in the field for a click.
    if (!/^https:\/\/([a-z0-9-]+\.)*dodopayments\.com\//.test(document.referrer)) return setFresh({ key: bought, problem: null });
    setTrying(true);
    void applyKey(bought).then((problem) => {
      setTrying(false);
      if (problem) setFresh({ key: bought, problem });
    });
  }, []);

  const on = key.status === "on";
  const [title, text] =
    on && result !== "failed"
      ? [result === "paid" ? "Thank you, Pro is on" : "Pro is on", "Your key works on this device. Keep the email it came in, for your next one."]
      : WORDS[result];

  return (
    <>
      <div role="status">
        <h1 className="text-heading-40 text-balance sm:text-heading-48">{title}</h1>
        <p className="mt-4 text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{text}</p>
      </div>

      {result === "failed" ? (
        <div className="mt-8">
          <Button href="/pricing" hierarchy="secondary" size="lg">
            Back to pricing
          </Button>
        </div>
      ) : on ? (
        <div className="key-card card">
          <dl className="key-facts text-copy-16">
            <div>
              <dt>Plan</dt>
              <dd>{PLANS[key.plan].name}</dd>
            </div>
            {COUNTS.map(([kind, label]) =>
              key.limit ? (
                <div key={kind}>
                  <dt>{label}</dt>
                  <dd className="tabular-nums">
                    {countOf(kind, key.opened)} of {key.limit[kind]}
                  </dd>
                </div>
              ) : null,
            )}
            {key.limit ? null : (
              <div>
                <dt>Items and templates</dt>
                <dd>No limit</dd>
              </div>
            )}
            {key.next ? (
              <div>
                <dt>Counts start again</dt>
                <dd>{nextDay(key)}</dd>
              </div>
            ) : null}
          </dl>
          <div className="key-actions">
            {back && (left(key, kindOf(back.path.split("/")[2])) !== 0 || key.opened.includes(back.path.split("/")[2])) ? (
              <Button href={back.path} size="lg">
                Back to {back.name}
              </Button>
            ) : (
              <Button href="/components" size="lg">
                Browse components
              </Button>
            )}
            <button type="button" className="key-link text-label-14" onClick={async () => setFailed(await removeKey())}>
              Remove the key from this device
            </button>
          </div>
          <p role="status" className="text-copy-14 text-[var(--muted)]">
            {failed?.error}
          </p>
        </div>
      ) : (
        <div className="key-card card" aria-busy={trying || undefined} style={{ visibility: key.status === "checking" ? "hidden" : undefined }}>
          {trying ? (
            <p className="text-copy-16 text-[var(--muted)]">Putting your key to work…</p>
          ) : (
            <>
              {key.status === "off" ? (
                <p className="mb-4 text-copy-14 text-pretty text-[var(--muted)]">
                  The key on this device has stopped, because the membership ended or was refunded. What you already copied stays yours. To go on,{" "}
                  <Link href="/pricing" className="key-link">
                    pick a plan
                  </Link>
                  .
                </p>
              ) : null}
              <KeyForm key={fresh?.key} start={fresh?.key} problem={fresh?.problem} />
            </>
          )}
        </div>
      )}
    </>
  );
}

