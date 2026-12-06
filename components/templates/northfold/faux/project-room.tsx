"use client";

/**
 * The project room: a client asks, the Northfold team checks, answers and suggests next steps.
 * Every step slides; nothing snaps. The message types into the composer and travels up into its
 * bubble, rows open with their height, the reply opens out of its corner and its lines fade in,
 * the chips rise. When the thread is taller than the window, older items glide up under a soft
 * top mask. After a hold, everything glides up and fades, and the loop starts again.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Attachment01Icon, Mic01Icon, ArrowUp02Icon } from "../icons";
import { NorthfoldMark } from "../logo";
import { usePlayer, type Player } from "./player";
import { Collapse, DotLoader, SpinCheck, Check } from "./bits";

const ASK = "Can we launch the new billing dashboard before the board meeting on the 20th?";
const STEPS = ["Design signed off", "14 of 16 screens built", "QA starts Monday"];
const REPLY = ["Yes. We can ship on the 18th, two days early.", "I’ll send you a live preview on Friday."];
const CHIPS = ["Open the live preview", "See the timeline", "Book a review call"];

type S = {
  run: number;
  draft: string;
  pulse: boolean;
  sent: boolean;
  checking: boolean;
  checked: boolean;
  steps: number;
  done: number;
  reply: boolean;
  chips: boolean;
  exit: boolean;
};

const START: S = { run: 0, draft: "", pulse: false, sent: false, checking: false, checked: false, steps: 0, done: 0, reply: false, chips: false, exit: false };
const FINAL: S = { ...START, sent: true, checked: true, steps: 3, done: 3, reply: true, chips: true };

export function ProjectRoom() {
  const root = useRef<HTMLDivElement>(null);
  const draftRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const script = async (p: Player<S>) => {
    p.set((s) => ({ ...START, run: s.run + 1 }));
    await p.wait(600);
    for (let i = 1; i <= ASK.length; i++) {
      p.set({ draft: ASK.slice(0, i) });
      await p.wait(28);
    }
    await p.wait(380);
    p.set({ pulse: true });
    await p.wait(260);
    from.current = draftRef.current?.getBoundingClientRect() ?? null;
    p.set({ sent: true, draft: "", pulse: false });
    await p.wait(900);
    p.set({ checking: true });
    await p.wait(1800);
    p.set({ checking: false, checked: true });
    await p.wait(520);
    for (let i = 1; i <= STEPS.length; i++) {
      p.set({ steps: i });
      await p.wait(700);
      p.set({ done: i });
      await p.wait(300);
    }
    await p.wait(300);
    p.set({ reply: true });
    await p.wait(1500);
    p.set({ chips: true });
    await p.wait(3800);
    p.set({ exit: true });
    await p.wait(420);
  };

  const { state: s, live } = usePlayer(root, { initial: START, final: FINAL, script });

  // The sent message travels from the composer up to its place in the thread.
  useLayoutEffect(() => {
    const b = bubbleRef.current;
    const f = from.current;
    if (!s.sent || !b || !f || typeof b.animate !== "function") return;
    from.current = null;
    const t = b.getBoundingClientRect();
    b.animate(
      [
        { transform: `translate(${f.left - t.left - 14}px, ${f.top - t.top - 10}px)`, backgroundColor: "rgb(244 245 242 / 0)", boxShadow: "inset 0 0 0 1px rgb(231 231 226 / 0)" },
        { transform: "none" },
      ],
      { duration: 640, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
    );
  }, [s.sent]);

  // When the thread is taller than its window, the older items glide up under the top mask.
  const [off, setOff] = useState(0);
  useLayoutEffect(() => {
    const view = viewRef.current;
    const inner = innerRef.current;
    if (!view || !inner) return;
    const fit = () => setOff(Math.max(0, inner.offsetHeight - view.clientHeight));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(inner);
    ro.observe(view);
    return () => ro.disconnect();
  }, [s.run]);

  return (
    <div ref={root} className="nf-pr" data-live={live ? "" : undefined}>
      <div className="nf-pr-head">
        <span className="nf-pr-icon" aria-hidden="true">
          <NorthfoldMark size={12} />
        </span>
        <span className="nf-pr-title">Project room · Billing platform</span>
        <span className="nf-pr-live">
          <i aria-hidden="true" />
          Live
        </span>
      </div>

      <div ref={viewRef} className="nf-pr-view">
        <div ref={innerRef} key={s.run} className="nf-pr-thread" data-exit={s.exit ? "" : undefined} style={{ "--off": `${-off}px` } as CSSProperties}>
          {s.sent ? (
            <div ref={bubbleRef} className="nf-pr-ask">
              {ASK}
            </div>
          ) : null}

          <div className="nf-pr-status">
            <Collapse open={s.checking}>
              <div className="nf-pr-checking">
                <DotLoader />
                <span>Northfold team is checking…</span>
              </div>
            </Collapse>
            <Collapse open={s.checked}>
              <div className="nf-pr-checked">
                <Check on={s.checked} size={14} />
                <span>Checked the plan, the build and QA</span>
              </div>
            </Collapse>
            {STEPS.map((t, i) => (
              <Collapse key={t} open={s.steps > i}>
                <div className="nf-pr-step">
                  <SpinCheck done={s.done > i} />
                  <span>{t}</span>
                </div>
              </Collapse>
            ))}
          </div>

          <Collapse open={s.reply}>
            <div className="nf-pr-reply" data-on={s.reply ? "" : undefined}>
              {REPLY.map((l, i) => (
                <span key={l} className="nf-pr-line" style={{ "--i": i } as CSSProperties}>
                  {l}{" "}
                </span>
              ))}
            </div>
          </Collapse>

          <Collapse open={s.chips}>
            <div className="nf-pr-sugg" data-on={s.chips ? "" : undefined}>
              <span className="nf-pr-sugg-label">Suggestions</span>
              {CHIPS.map((c, i) => (
                <span key={c} className="nf-pr-chip" style={{ "--i": i } as CSSProperties}>
                  {c}
                </span>
              ))}
            </div>
          </Collapse>
        </div>
      </div>

      <div className="nf-pr-composer">
        <span className="nf-pr-field">
          {s.draft ? (
            <span ref={draftRef} className="nf-pr-draft">
              {s.draft}
            </span>
          ) : (
            <span className="nf-pr-placeholder">Reply to Northfold…</span>
          )}
        </span>
        <span className="nf-pr-tools" aria-hidden="true">
          <Attachment01Icon size={16} />
          <span className="nf-pr-tools-right">
            <Mic01Icon size={16} />
            <span className="nf-pr-send" data-pulse={s.pulse ? "" : undefined}>
              <ArrowUp02Icon size={14} strokeWidth={2} />
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}
