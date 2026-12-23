"use client";

// What a Pro item shows in place of its code and prompts until a key opens it. The real lock is in the
// backend (worker/api/files.ts); this is only the sign on the door. Used by the code tabs (tabs.tsx).

import { useState } from "react";
import { Button } from "@/components/site/button";
import { askForPro, isOpen, itemOf, left, nextDay, openItem, useKey, type Failure } from "./key";

/** Addresses under /pro are paid files. */
export const isProFile = (src: string | undefined) => !!src?.startsWith("/pro/");

/** True while this file should show the note instead of loading. */
export function useLocked(src: string | undefined) {
  const key = useKey();
  const item = itemOf(src);
  return isProFile(src) && !(item && isOpen(key, item));
}

export function ProNote({ src, what }: { src: string; what: string }) {
  const key = useKey();
  const item = itemOf(src)!;
  const room = left(key);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);

  const open = async () => {
    setBusy(true);
    setFailed(await openItem(item));
    setBusy(false);
  };

  const [title, text] =
    key.status === "off"
      ? ["Your key has stopped.", "The membership ended or was refunded. What you already copied stays yours."]
      : key.status === "down"
        ? ["We can’t check your key right now.", "Give it a minute and try again."]
        : room === null
          ? ["This is a Pro item.", `The preview is open to everyone. ${what} needs a Pro key.`]
          : room
            ? ["Open this item?", `It counts as 1 of your ${key.status === "on" ? key.limit : ""} this month. You have ${room} left.`]
            : ["You opened all of this month’s items.", `The next ones open on ${nextDay(key)}. Lifetime has no limit.`];

  return (
    <div
      className="flex flex-col items-center justify-center gap-4 text-center font-sans"
      style={{ minHeight: 220, visibility: key.status === "checking" ? "hidden" : undefined }}
    >
      <p className="max-w-prose text-copy-14 text-pretty text-[var(--muted)]">
        <strong className="block font-medium text-[var(--fg)]">{title}</strong> {failed?.error ?? text}
      </p>
      {key.status === "down" ? null : room ? (
        <Button onClick={open} loading={busy} loadingText="Opening">
          Open it
        </Button>
      ) : (
        <Button onClick={() => askForPro({ item })}>{room === 0 ? "See Lifetime" : "Get the code"}</Button>
      )}
    </div>
  );
}
