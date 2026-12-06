"use client";

import type { CSSProperties, MouseEvent } from "react";
import { Navigation03Icon } from "./icons";

/** Where the template lives. The logo always brings people back to its top. */
export const NORTHFOLD_HOME = "/templates/northfold/preview";

/** The Northfold mark alone: a navigation arrow that, turned 45°, points due north. */
export function NorthfoldMark({ size = 22, className }: { size?: number; className?: string }) {
  return <Navigation03Icon size={size} className={className ? `nf-mark ${className}` : "nf-mark"} strokeWidth={1.6} />;
}

/**
 * The logo: the mark + "Northfold" in the serif. Hover (mouse only): the arrow turns slowly to
 * point north (700ms) and settles back when the pointer leaves (220ms). Click: back to the top,
 * freshly loaded, never where the browser last was.
 */
export function NorthfoldLogo({ className, style }: { className?: string; style?: CSSProperties }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    location.reload();
  };
  return (
    <a href={NORTHFOLD_HOME} className={className ? `nf-logo ${className}` : "nf-logo"} style={style} onClick={onClick} aria-label="Northfold, back to top">
      <NorthfoldMark />
      <span className="nf-logo-word">Northfold</span>
    </a>
  );
}
