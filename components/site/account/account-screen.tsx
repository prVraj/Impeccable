"use client";

// Everything on /account, in order: profile, purchases, delete. Decides what to show while loading, when
// signed out, when the answer didn't come, and right after the account was deleted.

import { useState } from "react";
import { Button } from "@/components/site/button";
import { signInPath } from "./actions";
import { DeleteAccount } from "./delete-account";
import { Profile } from "./profile";
import { Purchases } from "./purchases";
import { refreshMe, useMe } from "./use-me";

/** `names`: what each template is called, by its slug. */
export function AccountScreen({ names }: { names: Record<string, string> }) {
  const { status, me } = useMe();
  const [deleted, setDeleted] = useState(false);

  if (status === "loading") return <p className="text-copy-16 text-[var(--muted)]">Loading your account…</p>;
  if (status === "in") {
    return (
      <div className="flex flex-col gap-12">
        <Profile user={me.user} />
        <Purchases names={names} me={me} />
        <DeleteAccount member={me.entitlements.some((e) => e.kind === "membership")} onDeleted={() => setDeleted(true)} />
      </div>
    );
  }
  const out = status === "out";
  return (
    <div className="flex flex-col items-start gap-4">
      <p role="status" className="text-copy-16 text-pretty text-[var(--muted)]">
        {!out
          ? "Your account didn’t load. Check your connection and try again."
          : deleted
            ? "Your account is deleted and you’re signed out. Thank you for being here."
            : "Sign in to see your account and what you bought."}
      </p>
      {out ? (
        deleted ? null : <Button href={signInPath("/account")}>Sign in</Button>
      ) : (
        <Button hierarchy="secondary" onClick={() => void refreshMe()}>
          Try again
        </Button>
      )}
    </div>
  );
}
