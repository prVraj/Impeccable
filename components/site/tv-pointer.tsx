"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ChannelProps } from "./tv-screen";

/** One stop of the drawn pointer: where on the button (0 to 1 each way), when it gets there, and whether it is pressed. */
export type Stop = { at: number; x: number; y: number; press?: boolean };

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A drawn pointer that visits the button inside it, for buttons that answer the pointer (home iMac channels).
 * It glides from stop to stop, holds the button down on `press` stops and tells the button about it with real
 * pointer events. With reduced motion it stays away. `data-click-pop` keeps the site-wide click burst out of it. `lap` is one whole visit, in ms.
 */
export function TvPointer({ stops, lap, onLoop, children }: { stops: Stop[]; lap: number; onLoop?: ChannelProps["onLoop"]; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const beat = useRef(onLoop);
  useEffect(() => {
    beat.current = onLoop;
  }, [onLoop]);

  useEffect(() => {
    const st = stage.current, cur = cursor.current, btn = st?.querySelector("button");
    if (!st || !cur || !btn || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, t0 = 0, round = -1, inside = false, down = false, ended = true;
    const send = (type: string, clientX: number, clientY: number) =>
      btn.dispatchEvent(new PointerEvent(type, { bubbles: type === "pointerup", clientX, clientY, pointerType: "mouse", button: 0 }));
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      t0 ||= now + 500;
      if (now < t0) return;
      const t = (now - t0) % lap, n = Math.floor((now - t0) / lap);
      if (n !== round) {
        round = n;
        ended = false;
        beat.current?.("start");
      }
      let i = 0;
      while (i < stops.length - 1 && stops[i + 1].at <= t) i++;
      const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)];
      const u = b.at > a.at ? smooth(Math.min(1, (t - a.at) / (b.at - a.at))) : 1;
      const fx = a.x + (b.x - a.x) * u, fy = a.y + (b.y - a.y) * u;
      // The tube is drawn scaled, so the pointer is placed in the stage's own pixels.
      const r = btn.getBoundingClientRect(), s = st.getBoundingClientRect(), k = s.width / st.offsetWidth || 1;
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      cur.style.transform = `translate(${(x - s.left) / k}px, ${(y - s.top) / k}px) scale(${a.press ? 0.9 : 1})`;
      cur.style.opacity = "1";
      const on = fx > 0 && fx < 1 && fy > 0 && fy < 1;
      if (on !== inside) {
        inside = on;
        send(on ? "pointerenter" : "pointerleave", x, y);
      } else if (on) send("pointermove", x, y);
      if (!!a.press !== down) {
        down = !!a.press;
        send(down ? "pointerdown" : "pointerup", x, y);
      }
      if (!ended && i === stops.length - 1 && t - stops[i].at > 600) {
        ended = true;
        beat.current?.("end");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (down) send("pointerup", 0, 0);
    };
  }, [stops, lap]);

  return (
    <div ref={stage} data-click-pop="" className="pointer-events-none relative grid h-full place-items-center">
      {children}
      <div ref={cursor} className="absolute top-0 left-0" style={{ opacity: 0, transformOrigin: "0 0" }}>
        <svg width={18} height={18} viewBox="5 3 19 19" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
          <path d="M5 3l14 8.5-6.2 1.3L9.6 19z" fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
