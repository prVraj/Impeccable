"use client";

/** Small parts shared by the fake UIs: a height collapse, the dot loader, the spinner that becomes a check, an initials avatar. */

import type { CSSProperties, ReactNode } from "react";

/** Opens to its content's height (slow), closes fast. Content fades in after the room is made. */
export function Collapse({ open, children, className, style }: { open: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className ? `nf-col ${className}` : "nf-col"} data-open={open ? "" : undefined} style={style} aria-hidden={!open}>
      <div className="nf-col-in">{children}</div>
    </div>
  );
}

/** A tiny 3×3 dot loader whose dots fade in a slow diagonal wave (1.6s). */
export function DotLoader({ className }: { className?: string }) {
  return (
    <span className={className ? `nf-dots ${className}` : "nf-dots"} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} style={{ "--k": (i % 3) + Math.floor(i / 3) } as CSSProperties} />
      ))}
    </span>
  );
}

/** A spinner that turns into a moss check with a short draw (spinner fades as the check draws). */
export function SpinCheck({ done, size = 16 }: { done: boolean; size?: number }) {
  return (
    <span className="nf-spincheck" data-done={done ? "" : undefined} style={{ "--s": `${size}px` } as CSSProperties} aria-hidden="true">
      <svg className="nf-spin" viewBox="0 0 16 16" width={size} height={size}>
        <circle cx="8" cy="8" r="6" fill="none" strokeWidth="1.5" />
      </svg>
      <svg className="nf-check" viewBox="0 0 16 16" width={size} height={size}>
        <path d="M3.5 8.5 6.5 11.25 12.5 5" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      </svg>
    </span>
  );
}

/** A plain drawn check (draws when `on`). */
export function Check({ on = true, size = 16, className }: { on?: boolean; size?: number; className?: string }) {
  return (
    <svg className={className ? `nf-check nf-check-solo ${className}` : "nf-check nf-check-solo"} data-on={on ? "" : undefined} viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.25 12.5 5" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    </svg>
  );
}

/** Initials in a circle. No faces on this page except the one real person, and only if a photo is added. */
export function Initials({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  const ini = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span className={className ? `nf-ini ${className}` : "nf-ini"} style={{ "--s": `${size}px` } as CSSProperties} aria-hidden="true">
      {ini}
    </span>
  );
}
