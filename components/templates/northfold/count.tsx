"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SettleCounter } from "@/items/settle-counter/settle-counter";
import { useInView, useReducedMotion } from "./reveal";

/**
 * A number that settles from `from` to `to` when it is first seen (Settle counter, props only).
 * With reduced motion it simply shows `to`. `label` is read by screen readers before the number.
 */
export function Count({
  from,
  to,
  delay = 200,
  label,
  className,
  style,
  separator,
}: {
  from: number | string;
  to: number | string;
  delay?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
  separator?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const still = useReducedMotion();
  const [value, setValue] = useState<number | string>(from);
  useEffect(() => {
    if (still) {
      setValue(to);
      return;
    }
    if (!seen) return;
    const t = window.setTimeout(() => setValue(to), delay);
    return () => clearTimeout(t);
  }, [seen, still, to, delay]);
  return (
    <span ref={ref} className={className ? `nf-num ${className}` : "nf-num"} style={style}>
      <SettleCounter value={value} aria-label={label} separator={separator} />
    </span>
  );
}
