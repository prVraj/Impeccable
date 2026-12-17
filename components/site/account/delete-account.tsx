"use client";

// Delete account, at the bottom of /account. It can't be undone, so the person types DELETE first. The
// backend cancels a running membership before it deletes anything (worker/api/account.ts).

import { useState, type FormEvent } from "react";
import { Button } from "@/components/site/button";
import { deleteAccount } from "./actions";

export function DeleteAccount({ member, onDeleted }: { member: boolean; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function remove(e: FormEvent) {
    e.preventDefault();
    if (busy || typed !== "DELETE") return;
    setBusy(true);
    setProblem(undefined);
    const message = await deleteAccount();
    if (!message) return onDeleted();
    setBusy(false);
    setProblem(message);
  }

  return (
    <section aria-labelledby="delete" className="border-t border-[var(--line)] pt-8">
      <h2 id="delete" className="text-heading-20">
        Delete account
      </h2>
      <p className="mt-2 max-w-prose text-copy-14 text-pretty text-[var(--muted)]">
        Removes your profile and signs you out everywhere. {member ? "Your membership is canceled right away, with no refund for the rest of the period. " : ""}
        You lose access to downloads you bought. This can’t be undone.
      </p>
      {open ? (
        <form onSubmit={remove} className="mt-4" style={{ maxWidth: 420 }}>
          <label htmlFor="confirm" className="text-label-14 font-medium">
            Type DELETE to confirm
          </label>
          <input
            id="confirm"
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="mt-2 h-10 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 text-copy-16"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <Button type="submit" loading={busy} loadingText="Deleting…" disabled={typed !== "DELETE"}>
              Delete my account
            </Button>
            <Button
              hierarchy="tertiary"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setTyped("");
                setProblem(undefined);
              }}
            >
              Keep it
            </Button>
          </div>
          <p role="alert" className="mt-2 text-copy-14 text-pretty">
            {problem}
          </p>
        </form>
      ) : (
        <div className="mt-4">
          <Button hierarchy="secondary" onClick={() => setOpen(true)}>
            Delete account
          </Button>
        </div>
      )}
    </section>
  );
}
