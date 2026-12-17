"use client";

// The round picture of a signed-in person. Their Google or GitHub picture when it loads, their initials
// when there is none or it fails. The size is fixed, so nothing moves while it loads.

import { useState } from "react";
import type { Me } from "./use-me";

const initials = (user: Me["user"]) =>
  (user.name.trim() || user.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join("")
    .toUpperCase();

export function Avatar({ user, size }: { user: Me["user"]; size: number }) {
  const [failed, setFailed] = useState<string | null>(null); // the address that failed, so a new one gets a try
  const picture = user.image && user.image !== failed ? user.image : null;
  return (
    <span
      aria-hidden="true"
      className={size > 40 ? "text-label-18 font-medium" : "text-label-11 font-medium"}
      style={{
        display: "inline-grid",
        placeItems: "center",
        flexShrink: 0,
        width: size,
        height: size,
        overflow: "hidden",
        borderRadius: "50%",
        color: "var(--fg)",
        background: "var(--panel-2)",
        outline: "1px solid color-mix(in srgb, var(--fg) 12%, transparent)",
        outlineOffset: -1,
      }}
    >
      {picture ? (
        // no-referrer: Google and GitHub don't learn which page someone was on.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture}
          alt=""
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setFailed(picture)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        initials(user)
      )}
    </span>
  );
}
