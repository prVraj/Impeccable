"use client";

import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { FireIcon } from "@/components/site/hugeicons";

/** Where the template lives. The logo always brings people back to its top. */
export const EMBER_HOME = "/templates/ember/preview";

/**
 * The Ember logo: the Hugeicons flame + wordmark. At rest the flame is drawn in the text color.
 * Hover (mouse only): it warms to ember and gets a soft glow (slow in), and the flame sways gently
 * from its base, like a candle in a draft. When the pointer leaves, it settles back from wherever
 * it was in about a quarter second, never a snap. Click: back to the hero, freshly loaded.
 */
export function EmberLogo({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const a = ref.current;
    const flame = a?.querySelector<SVGPathElement>(".lp-logo-mark path");
    if (!a || !flame) return;
    const can = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    let live: Animation | null = null;

    const enter = () => {
      if (!can.matches) return;
      live?.cancel();
      live = flame.animate(
        [
          { transform: "none" },
          { transform: "scale(1.02, 1.07) skewX(-3deg)" },
          { transform: "scale(0.99, 1.02) skewX(2deg)" },
          { transform: "scale(1.02, 1.06) skewX(-1.5deg)" },
          { transform: "none" },
        ],
        { duration: 1800, iterations: Infinity, easing: "ease-in-out" },
      );
    };

    // Leave: freeze where it is, then glide home fast from that frame.
    const leave = () => {
      if (!live) return;
      const from = getComputedStyle(flame).transform;
      live.cancel();
      live = from && from !== "none"
        ? flame.animate([{ transform: from }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.3, 0, 0.2, 1)" })
        : null;
    };

    a.addEventListener("pointerenter", enter);
    a.addEventListener("pointerleave", leave);
    return () => {
      a.removeEventListener("pointerenter", enter);
      a.removeEventListener("pointerleave", leave);
      live?.cancel();
    };
  }, []);

  // Click: reload the page and land on the hero, not where the browser last was.
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    location.reload();
  };

  return (
    <a ref={ref} href={EMBER_HOME} className={className ? `lp-logo ${className}` : "lp-logo"} style={style} onClick={onClick} aria-label="Ember, back to top">
      <FireIcon size={22} className="lp-logo-mark" />
      <span className="lp-h3">Ember</span>
    </a>
  );
}
