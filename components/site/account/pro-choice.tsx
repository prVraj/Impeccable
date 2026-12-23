"use client";

// Monthly or yearly, then Get Pro. One button for both, so its message and its "You have Pro" show once.
// The choice hides for members but keeps its room, so nothing on the page moves. Until the first Pro
// item exists (PRO_ITEMS empty), a quiet "Coming soon" stands where the button goes: nothing to sell yet.

import { useState } from "react";
import { MEMBERSHIP, PRO_ITEMS } from "@/lib/pro";
import { BuyButton } from "./buy-button";
import { useMember } from "./use-me";

const CHOICES = [
  { interval: "month", name: "Monthly" },
  { interval: "year", name: "Yearly" },
] as const;

export function ProChoice({ back }: { back: string }) {
  const [chosen, choose] = useState<"month" | "year">("month");
  const member = useMember();
  return (
    // The room below is for the button's message, as on the other cards.
    <div style={{ paddingBottom: 52 }}>
      <fieldset className="mb-4 flex gap-6" style={{ visibility: member ? "hidden" : undefined }}>
        <legend className="sr-only">How often to pay</legend>
        {CHOICES.map((c) => (
          <label key={c.interval} className="flex cursor-pointer items-center gap-2 text-copy-14" style={{ minHeight: 40 }}>
            <input
              type="radio"
              name="pro-interval"
              checked={chosen === c.interval}
              onChange={() => choose(c.interval)}
              style={{ width: 16, height: 16, accentColor: "var(--brand-500)" }}
            />
            {c.name}
          </label>
        ))}
      </fieldset>
      {PRO_ITEMS.length ? (
        <BuyButton product={MEMBERSHIP} interval={chosen} label="Get Pro" back={back} hierarchy="primary" size="md" align="left" />
      ) : (
        // A label, not a button: same height as the button, so the card keeps its size.
        <p className="flex items-center text-label-14 font-medium text-[var(--muted)]" style={{ minHeight: "var(--btn-h-md)" }}>
          Coming soon
        </p>
      )}
    </div>
  );
}
