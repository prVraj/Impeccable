"use client";

// The two buttons on /signin and the message when a try failed. Reads ?next= (where to go back to) and
// ?error= (why the last try failed) from the address. Someone already signed in gets a way onward.

import { useEffect, useState } from "react";
import { Button } from "@/components/site/button";
import { safeNext, signIn } from "./actions";
import { useArriving, useMe } from "./use-me";

/** Reasons a try can fail, in plain words. Anything else gets the last line. */
const WHY: Record<string, string> = {
  email_not_verified: "That account’s email isn’t verified yet. Verify it with Google or GitHub, then try again.",
  account_not_linked: "You already have an account with this email. Sign in the way you did the first time.",
  access_denied: "You closed the sign-in before it finished. Nothing was shared.",
  email_not_found: "That account didn’t share an email address, and we need one. Try the other button.",
};
const OTHER = "That didn’t work. Please try again.";

const PROVIDERS = [
  ["google", "Continue with Google"],
  ["github", "Continue with GitHub"],
] as const;

export function SignIn() {
  const { status, me } = useMe();
  const arriving = useArriving();
  const [next, setNext] = useState("/account");
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    setNext(safeNext(query.get("next")));
    const error = query.get("error");
    if (error) setProblem(Object.hasOwn(WHY, error) ? WHY[error] : OTHER);
    const wake = () => setBusy(null); // back from Google with the browser's Back button
    window.addEventListener("pageshow", wake);
    return () => window.removeEventListener("pageshow", wake);
  }, []);

  async function go(provider: "google" | "github") {
    if (busy) return;
    setProblem(undefined);
    setBusy(provider);
    const message = await signIn(provider, next);
    if (message) {
      setProblem(message);
      setBusy(null);
    }
  }

  if (status === "in") {
    return (
      <div className="mt-8 flex flex-col items-start gap-4" style={{ minHeight: 150 }}>
        <p className="text-copy-16 text-[var(--muted)]" style={{ overflowWrap: "anywhere" }}>
          You’re signed in as {me.user.email}.
        </p>
        <Button href={next}>Continue</Button>
      </div>
    );
  }
  return (
    <div className="mt-8 grid gap-3" style={{ minHeight: 150, alignContent: "start", visibility: arriving ? "hidden" : undefined }}>
      {PROVIDERS.map(([id, label]) => (
        <Button
          key={id}
          hierarchy="secondary"
          size="lg"
          onClick={() => void go(id)}
          loading={busy === id}
          loadingText="Opening…"
          disabled={!!busy && busy !== id}
        >
          {label}
        </Button>
      ))}
      <p role="alert" className="text-copy-14 text-pretty text-[var(--fg)]">
        {problem}
      </p>
    </div>
  );
}
