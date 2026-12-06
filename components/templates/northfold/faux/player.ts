"use client";

/**
 * The little clock behind every fake UI on the page. A fake UI writes its story as a script of
 * `set` and `wait` steps; the player runs it while the UI is on screen and the tab is visible,
 * pauses mid-wait when it isn't, and picks up where it stopped. Time only passes while it plays,
 * so a story never skips beats or bunches them up after a hidden tab.
 * With reduced motion the script never runs: the UI shows its finished frame.
 */

import { useEffect, useRef, useState, type RefObject } from "react";
import { useLive, useReducedMotion } from "../reveal";

export type Player<S> = {
  /** Change part of the scene. */
  set: (patch: Partial<S> | ((s: S) => Partial<S>)) => void;
  /** Wait this long, counting only while the scene can be seen. */
  wait: (ms: number) => Promise<void>;
};

const STOP = Symbol("stop");

type Pending = { resolve: () => void; reject: (e: unknown) => void; left: number; at: number; timer: number | null };

export function usePlayer<S extends object>(
  ref: RefObject<Element | null>,
  {
    initial,
    final,
    script,
    loop = true,
    gate = true,
  }: {
    initial: S;
    /** The finished frame, shown with reduced motion. */
    final: S;
    script: (p: Player<S>) => Promise<void>;
    loop?: boolean;
    /** Extra condition to play (a parent's "active" state). */
    gate?: boolean;
  },
) {
  const reduced = useReducedMotion();
  const seen = useLive(ref);
  const live = seen && gate && !reduced;
  const [state, setState] = useState<S>(initial);
  const liveRef = useRef(live);
  const pending = useRef<Pending | null>(null);
  const started = useRef(false);
  const gone = useRef(false);
  const scriptRef = useRef(script);
  scriptRef.current = script;

  // Pause or resume the current wait when visibility changes.
  useEffect(() => {
    liveRef.current = live;
    const p = pending.current;
    if (!p) return;
    if (live && p.timer === null) {
      p.at = performance.now();
      p.timer = window.setTimeout(() => {
        pending.current = null;
        p.resolve();
      }, p.left);
    } else if (!live && p.timer !== null) {
      clearTimeout(p.timer);
      p.timer = null;
      p.left = Math.max(0, p.left - (performance.now() - p.at));
    }
  }, [live]);

  // Reduced motion: the finished frame, still.
  useEffect(() => {
    if (reduced) setState(final);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Start the story the first time it can be seen; it runs until the page goes away.
  useEffect(() => {
    if (!live || started.current) return;
    started.current = true;
    const player: Player<S> = {
      set: (patch) => {
        if (gone.current) return;
        setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
      },
      wait: (ms) =>
        new Promise<void>((resolve, reject) => {
          if (gone.current) return reject(STOP);
          const p: Pending = { resolve, reject, left: ms, at: performance.now(), timer: null };
          pending.current = p;
          if (liveRef.current) {
            p.timer = window.setTimeout(() => {
              pending.current = null;
              resolve();
            }, ms);
          }
        }),
    };
    (async () => {
      try {
        do {
          await scriptRef.current(player);
        } while (loop && !gone.current);
      } catch (e) {
        if (e !== STOP) throw e;
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  // Leave the page: stop the story for good.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      const p = pending.current;
      if (p) {
        if (p.timer !== null) clearTimeout(p.timer);
        p.reject(STOP);
      }
      pending.current = null;
    };
  }, []);

  return { state, live, reduced };
}
