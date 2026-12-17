"use client";

// The top of /account: picture, name, email and the GitHub username field. The username is only used to
// invite buyers to private template repositories; signing in with GitHub fills it in.

import { useState, type FormEvent } from "react";
import { Button } from "@/components/site/button";
import { saveGithubUsername } from "./actions";
import { Avatar } from "./avatar";
import type { Me } from "./use-me";

export function Profile({ user }: { user: Me["user"] }) {
  const saved = user.githubUsername ?? "";
  const [typed, setTyped] = useState<string | null>(null); // null: show what's saved
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();
  const value = typed ?? saved;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote(undefined);
    const problem = await saveGithubUsername(value.trim());
    setBusy(false);
    setNote(problem ?? "Saved.");
    if (!problem) setTyped(null);
  }

  return (
    <section aria-label="Profile">
      <div className="flex items-center gap-4">
        <Avatar user={user} size={56} />
        <div className="min-w-0">
          <p className="text-heading-20" style={{ overflowWrap: "anywhere" }}>
            {user.name}
          </p>
          <p className="text-copy-14 text-[var(--muted)]" style={{ overflowWrap: "anywhere" }}>
            {user.email}
          </p>
        </div>
      </div>
      <form onSubmit={save} className="mt-8" style={{ maxWidth: 420 }}>
        <label htmlFor="github" className="text-label-14 font-medium">
          GitHub username
        </label>
        <div className="mt-2 flex gap-3">
          <input
            id="github"
            value={value}
            onChange={(e) => {
              setTyped(e.target.value);
              setNote(undefined);
            }}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={40}
            aria-describedby="github-note"
            className="h-10 min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 text-copy-16"
          />
          <Button type="submit" hierarchy="secondary" loading={busy} loadingText="Saving…" disabled={value.trim() === saved}>
            Save
          </Button>
        </div>
        <p id="github-note" role="status" className="mt-2 text-copy-14 text-pretty text-[var(--muted)]">
          {note ?? "Used only to invite you to private template repositories."}
        </p>
      </form>
    </section>
  );
}
