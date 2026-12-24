"use client";

/**
 * Progress showcase, from Impeccable.
 *
 * A small card that walks someone through a set of steps, like setting up your product. Folded, it
 * shows how far they are and what comes next. Open, it lists the steps in
 * groups, one group open at a time. A step is:
 *   - "todo":   not done yet, a dashed circle (with a button when it has an `action`).
 *   - "review": handed in and waiting for someone, a clock and a small badge.
 *   - "done":   a circle that draws itself closed, with a check.
 * Finish the last step of a group and the next group opens by itself. A locked
 * group says what opens it, and its lock lifts when that happens. When every
 * step is done the card folds itself away to one line.
 *
 * Progress shows in one of three ways (`variant`): one bar, one segment per
 * step, or a ring around the number.
 *
 * No packages. Colors come from your theme (--foreground / --background, else
 * --fg / --bg), so it follows light and dark mode on its own.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

export type ProgressStatus = "todo" | "review" | "done";

export type ProgressStep = {
  /** A stable id, unique in the whole card. */
  id: string;
  label: string;
  status: ProgressStatus;
  /** Shows a button on the step while it is "todo". `true` uses `actionLabel`; a text is its own label. */
  action?: boolean | string;
  /** Makes the step's name a link to where it gets done. */
  href?: string;
};

export type ProgressGroup = {
  id: string;
  title: string;
  steps: ProgressStep[];
  /** What opens this group, like "Unlocks once the review is approved". Leave it out and the group is open. */
  locked?: string;
};

export type ProgressShowcaseProps = {
  groups: ProgressGroup[];
  /** A step's button was pressed. Save it, then pass the new `groups` back. */
  onAction?: (stepId: string, groupId: string) => void;
  /** How progress shows: one bar, one segment per step, or a ring around the number. */
  variant?: "bar" | "segments" | "ring";
  title?: string;
  /** Color of the progress and the finished checks. Any CSS color, including var(--…). */
  color?: string;
  /** Color of a step in review. */
  reviewColor?: string;
  /** Open or folded, when your code decides. Leave it out and the card keeps track itself. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Id of the group that starts open. Default: the first one with something left to do. */
  defaultGroup?: string;
  /** Show or hide the whole card, with its entrance and exit. */
  open?: boolean;
  /** The close button was pressed. Without it there is no close button. */
  onClose?: () => void;
  actionLabel?: string;
  nextLabel?: string;
  reviewLabel?: string;
  doneLabel?: string;
  className?: string;
  style?: CSSProperties;
};

/* ---------- the design: keep as written ---------- */

const SOFT = "cubic-bezier(.32,.72,0,1)"; // gentle start, long soft landing
const LEAVE = "cubic-bezier(.4,0,.6,1)"; // even and quick, for things on their way out
const GLIDE = "cubic-bezier(.45,.05,.15,1)"; // the progress moving forward
const UNFOLD_MS = 620; // the card opening
const FOLD_MS = 380; // the card folding
const OPEN_MS = 480; // one group opening
const CLOSE_MS = 320; // one group closing on its own
const ROW_MS = 460; // a row arriving
const STAGGER = 45; // between rows
const PROGRESS_MS = 900; // the progress reaching its new place
const PROGRESS_WAIT = 260; // lets the check draw first
const ADVANCE_WAIT = 1000; // a finished group rests before the next one opens
const FINISH_WAIT = 1700; // everything done rests before the card folds
const ENTER_MS = 640; // the whole card arriving
const EXIT_MS = 220; // and leaving

const R = 8; // step circle, in a 20 box
const C = 2 * Math.PI * R;
const RING_R = 17; // progress ring, in a 40 box
const RING_C = 2 * Math.PI * RING_R;

const CSS = `
.ips { --ips-fg: var(--foreground, var(--fg, #0a0a0a)); --ips-bg: var(--background, var(--bg, #ffffff));
  --ips-shell: color-mix(in oklab, var(--ips-fg) 5%, var(--ips-bg)); --ips-card: var(--ips-bg);
  --ips-line: color-mix(in oklab, var(--ips-fg) 12%, transparent); --ips-track: color-mix(in oklab, var(--ips-fg) 13%, transparent);
  --ips-soft: color-mix(in oklab, var(--ips-fg) 68%, var(--ips-shell)); --ips-quiet: color-mix(in oklab, var(--ips-fg) 60%, var(--ips-shell));
  --ips-done: color-mix(in oklab, var(--ips-color) 72%, var(--ips-fg)); --ips-wait: color-mix(in oklab, var(--ips-review) 78%, var(--ips-fg));
  box-sizing: border-box; position: relative; width: 100%; max-width: 344px; border: 1px solid var(--ips-line); border-radius: 20px; background: var(--ips-shell); color: var(--ips-fg);
  box-shadow: 0 1px 2px rgb(0 0 0 / .05), 0 12px 28px -12px rgb(0 0 0 / .22); font-size: 14px; line-height: 20px; text-align: start; -webkit-tap-highlight-color: transparent;
  animation: ips-in ${ENTER_MS}ms ${SOFT} both; }
@supports (color: oklab(from red l a b)) {
  .ips { --ips-shell: oklab(from var(--ips-bg) calc(l + .065 - .107 * (l - .145)) a b); --ips-card: oklab(from var(--ips-bg) calc(l + .115 - .12 * (l - .145)) a b); }
}
.ips[data-leaving] { pointer-events: none; animation: ips-out ${EXIT_MS}ms ${LEAVE} both; }
@keyframes ips-in { from { opacity: 0; transform: translateY(16px) scale(.98); filter: blur(4px); } }
@keyframes ips-out { to { opacity: 0; transform: translateY(8px) scale(.98); filter: blur(3px); } }
:where(.ips) *, :where(.ips) *::before, :where(.ips) *::after { box-sizing: border-box; }
:where(.ips) :is(p, ul, h3) { margin: 0; padding: 0; list-style: none; font: inherit; }
:where(.ips) button { appearance: none; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: inherit; cursor: pointer; }
:where(.ips) svg { display: block; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.ips :is(a, button):focus-visible { outline: 2px solid color-mix(in oklab, var(--ips-fg) 60%, transparent); outline-offset: 2px; }

.ips-head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 10px 17px; }
.ips[data-variant="ring"] .ips-head { gap: 12px; padding: 12px; }
.ips-names { flex: 1; min-width: 0; }
.ips-title { font-size: 15px; font-weight: 500; overflow-wrap: anywhere; }
.ips-pct { color: var(--ips-soft); font-size: 13px; font-variant-numeric: tabular-nums; }
.ips-tools { display: flex; gap: 6px; }
.ips-tool { position: relative; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; background: var(--ips-card); box-shadow: 0 0 0 1px var(--ips-line), 0 1px 2px rgb(0 0 0 / .06); transition: background-color .2s, transform .2s ${SOFT}; }
.ips-tool::after { content: ""; position: absolute; inset: -8px -3px; }
.ips-tool svg { width: 15px; height: 15px; }
.ips-corner { transform-box: fill-box; transform-origin: center; transition: transform ${OPEN_MS}ms ${SOFT}; }
.ips[data-expanded] .ips-corner { transform: rotate(180deg); }

.ips-meter { padding: 0 16px 13px; }
.ips-bar { height: 6px; border-radius: 99px; background: var(--ips-track); overflow: hidden; }
.ips-fill { position: relative; height: 100%; border-radius: 99px; background: var(--ips-color); box-shadow: inset 0 1px 0 rgb(255 255 255 / .32), inset 0 -1px 0 rgb(0 0 0 / .14); transform: translateX(calc(var(--ips-p) - 100%)); transition: transform ${PROGRESS_MS}ms ${GLIDE} ${PROGRESS_WAIT}ms; }
.ips-fill:dir(rtl) { transform: translateX(calc(100% - var(--ips-p))); }
.ips-segs { display: flex; gap: calc(var(--ips-gap) * 2 + 1px); }
.ips-segs > span { display: flex; min-width: 0; gap: var(--ips-gap); transition: opacity .5s; }
.ips-segs > span[data-locked] { opacity: .55; }
.ips-seg { position: relative; flex: 1; min-width: 1px; height: 6px; border-radius: 99px; background: var(--ips-track); overflow: hidden; }
.ips-seg::before, .ips-seg::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--ips-color); transform: scaleX(0); transform-origin: left; transition: transform ${PROGRESS_MS}ms ${GLIDE} ${PROGRESS_WAIT}ms; }
.ips-seg:dir(rtl)::before, .ips-seg:dir(rtl)::after { transform-origin: right; }
.ips-seg::before { opacity: .38; }
.ips-seg::after { box-shadow: inset 0 1px 0 rgb(255 255 255 / .32), inset 0 -1px 0 rgb(0 0 0 / .14); }
.ips-seg[data-status="review"]::before, .ips-seg[data-status="done"]::after { transform: none; }
.ips-ring { position: relative; flex: none; display: grid; place-items: center; width: 44px; height: 44px; }
.ips-ring > * { grid-area: 1 / 1; }
.ips-ring svg { width: 44px; height: 44px; }
.ips-ring circle { stroke-width: 3.5; stroke: var(--ips-track); }
.ips-ring .ips-arc { stroke: var(--ips-color); stroke-dasharray: ${RING_C.toFixed(3)}; stroke-dashoffset: calc(${RING_C.toFixed(3)}px * (1 - var(--ips-n))); transition: stroke-dashoffset ${PROGRESS_MS}ms ${GLIDE} ${PROGRESS_WAIT}ms, opacity .2s ${PROGRESS_WAIT}ms; }
.ips-ring .ips-arc[data-zero] { opacity: 0; }
.ips-ring .ips-pct { color: var(--ips-fg); font-size: 11px; font-weight: 600; letter-spacing: -.01em; transition: opacity .2s ${PROGRESS_WAIT + PROGRESS_MS - 200}ms; }
.ips-ring .ips-win { stroke: var(--ips-done); stroke-width: 2.6; stroke-dasharray: 18; stroke-dashoffset: 18; opacity: 0; transition: stroke-dashoffset .2s, opacity .1s; }
.ips[data-complete] .ips-ring .ips-pct { opacity: 0; }
.ips[data-complete] .ips-ring .ips-win { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset .5s ${SOFT} ${PROGRESS_WAIT + PROGRESS_MS}ms, opacity .1s ${PROGRESS_WAIT + PROGRESS_MS}ms; }

.ips-fold { display: grid; grid-template-rows: 0fr; overflow: hidden; opacity: 0; transition: grid-template-rows var(--ips-shut) ${SOFT}, opacity .18s ${LEAVE}; }
.ips-fold[data-open] { grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows var(--ips-unfold) ${SOFT}, opacity .3s ease-out; }
.ips-clip { min-height: 0; } /* the fold does the clipping: halfway, its row is shorter than the fold itself */
.ips-next { display: flex; flex-wrap: wrap; column-gap: 6px; padding: 0 17px 14px; font-size: 13px; line-height: 18px; color: var(--ips-soft); }
.ips-names .ips-next { flex-wrap: nowrap; padding: 0; white-space: nowrap; }
.ips-next b { min-width: 0; font-weight: 500; color: var(--ips-fg); overflow-wrap: anywhere; animation: ips-swap .5s ${SOFT} both; }
.ips-names .ips-next b { overflow: hidden; text-overflow: ellipsis; }
@keyframes ips-swap { from { opacity: 0; transform: translateY(5px); filter: blur(3px); } }

.ips-scroll { display: flex; flex-direction: column; gap: 5px; max-height: max(220px, calc(100vh - 150px)); max-height: max(220px, calc(100dvh - 150px)); padding: 1px 5px 5px; overflow-y: auto; scrollbar-width: none; --ips-top: 0px; --ips-end: 0px;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 var(--ips-top), #000 calc(100% - var(--ips-end)), transparent); mask-image: linear-gradient(to bottom, transparent, #000 var(--ips-top), #000 calc(100% - var(--ips-end)), transparent); }
.ips-scroll::-webkit-scrollbar { display: none; }
.ips-scroll[data-more-above] { --ips-top: 28px; }
.ips-scroll[data-more-below] { --ips-end: 28px; }
.ips-group { position: relative; flex: none; border-radius: 14px; background: var(--ips-card); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ips-fg) 5%, transparent), 0 1px 2px rgb(0 0 0 / .07); transition: background-color .5s, box-shadow .5s; }
.ips-group[data-locked] { background: transparent; box-shadow: 0 0 0 1px var(--ips-line); }
.ips-row, .ips-group { opacity: 0; transform: translateY(8px); filter: blur(3px); }
.ips-group { transition: opacity .16s ${LEAVE}, transform .16s ${LEAVE}, filter .16s ${LEAVE}, background-color .5s, box-shadow .5s; }
.ips-row { transition: opacity .14s ${LEAVE}, transform .14s ${LEAVE}, filter .14s ${LEAVE}; }
.ips[data-expanded] .ips-group { opacity: 1; transform: none; filter: none; transition: opacity ${ROW_MS}ms ${SOFT} calc(var(--ips-i) * ${STAGGER}ms), transform ${ROW_MS + 100}ms ${SOFT} calc(var(--ips-i) * ${STAGGER}ms), filter ${ROW_MS}ms ${SOFT} calc(var(--ips-i) * ${STAGGER}ms), background-color .5s, box-shadow .5s; }
.ips-group[data-open] .ips-row { opacity: 1; transform: none; filter: none; transition: opacity ${ROW_MS}ms ${SOFT} calc(60ms + var(--ips-i) * ${STAGGER}ms), transform ${ROW_MS + 100}ms ${SOFT} calc(60ms + var(--ips-i) * ${STAGGER}ms), filter ${ROW_MS}ms ${SOFT} calc(60ms + var(--ips-i) * ${STAGGER}ms); }
.ips-ghead { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 8px 12px; border-radius: 14px; font-weight: 500; }
.ips-gname { flex: 1; min-width: 0; overflow-wrap: anywhere; transition: color .4s; }
.ips-group[data-locked] .ips-ghead { cursor: default; }
.ips-group[data-locked] .ips-gname { color: var(--ips-soft); }
.ips-count { display: grid; align-items: center; justify-items: end; color: var(--ips-soft); font-size: 13px; font-weight: 400; font-variant-numeric: tabular-nums; }
.ips-count > * { grid-area: 1 / 1; opacity: 0; transition: opacity .15s; }
.ips-group[data-open] .ips-num, .ips-group[data-full]:not([data-open]) .ips-tick { opacity: 1; transition: opacity .35s .1s; }
.ips-tick { color: var(--ips-done); }
.ips-end { position: relative; display: grid; width: 18px; height: 18px; color: var(--ips-soft); }
.ips-end svg { grid-area: 1 / 1; width: 18px; height: 18px; }
.ips-chev { transition: transform ${OPEN_MS}ms ${SOFT}, opacity .4s .3s; }
.ips-group[data-open] .ips-chev { transform: scaleY(-1); }
.ips-group[data-locked] .ips-chev { opacity: 0; transition: opacity .15s; }
.ips-lock { opacity: 0; transition: opacity .22s .34s; }
.ips-shackle { transition: transform .34s ${SOFT}; transform: translateY(-3px); }
.ips-group[data-locked] .ips-lock { opacity: 1; transition: opacity .3s; }
.ips-group[data-locked] .ips-shackle { transform: none; }
.ips-lock[data-nudge] { animation: ips-nudge .5s ease-out; }
@keyframes ips-nudge { 20% { transform: rotate(-9deg); } 45% { transform: rotate(7deg); } 70% { transform: rotate(-4deg); } }
.ips-why { transition: grid-template-rows var(--ips-shut) ${SOFT}, margin var(--ips-shut) ${SOFT}, opacity .18s ${LEAVE}; }
.ips-why[data-open] { margin-top: -10px; }
.ips-note { padding: 0 12px 11px; color: var(--ips-quiet); font-size: 13px; line-height: 18px; overflow-wrap: anywhere; }
.ips-steps { padding: 0 12px 8px; }

.ips-row { display: flex; align-items: flex-start; gap: 9px; min-height: 36px; padding: 5px 0; }
.ips-icon { flex: none; width: 18px; height: 18px; margin: 4px 0; }
.ips-icon svg { width: 18px; height: 18px; overflow: visible; }
.ips-dash { stroke: color-mix(in oklab, var(--ips-fg) 46%, transparent); stroke-dasharray: 2 ${(C / 10 - 2).toFixed(4)}; transition: opacity .3s .15s; }
.ips-disc { stroke: none; fill: currentColor; opacity: 0; transition: opacity .4s .2s; }
.ips-draw { stroke-dasharray: ${C.toFixed(3)}; stroke-dashoffset: ${C.toFixed(3)}; opacity: 0; transition: stroke-dashoffset .25s, opacity .15s, stroke .4s; }
.ips-check { stroke-dasharray: 11; stroke-dashoffset: 11; opacity: 0; transition: stroke-dashoffset .15s, opacity .1s; }
.ips-hands { opacity: 0; transform-origin: 10px 10px; transform: rotate(-120deg); transition: opacity .15s, transform .6s ${SOFT}; }
.ips-icon { color: var(--ips-done); transition: color .4s; }
.ips-row[data-status="review"] .ips-icon { color: var(--ips-wait); }
.ips-row:not([data-status="todo"]) .ips-dash { opacity: 0; }
.ips-row:not([data-status="todo"]) .ips-disc { opacity: .13; }
.ips-row:not([data-status="todo"]) .ips-draw { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset .55s ${SOFT}, opacity .1s; }
.ips-row[data-status="review"] .ips-hands { opacity: 1; transform: none; transition: opacity .3s .15s, transform .6s ${SOFT}; }
.ips-row[data-status="done"] .ips-check { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset .36s ${SOFT} .34s, opacity .05s .34s; }
.ips-label { flex: 1; min-width: 0; padding: 3px 0; color: var(--ips-soft); overflow-wrap: anywhere; transition: color .4s; }
.ips-row[data-status="done"] .ips-label { color: var(--ips-quiet); }
.ips-label a { color: inherit; border-radius: 4px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-color: color-mix(in oklab, currentColor 35%, transparent); transition: color .2s, text-decoration-color .2s; }
.ips-act { position: relative; flex: none; height: 26px; padding: 0 9px; border-radius: 8px; background: var(--ips-fg); color: var(--ips-bg); font-size: 12.5px; font-weight: 500; line-height: 26px; white-space: nowrap; box-shadow: 0 1px 2px rgb(0 0 0 / .2); transition: background-color .2s, transform .2s ${SOFT}; }
.ips-act::after { content: ""; position: absolute; inset: -5px -8px; }
.ips-act[data-gone] { pointer-events: none; animation: ips-gone .2s ${LEAVE} both; }
@keyframes ips-gone { to { opacity: 0; transform: scale(.9); filter: blur(3px); } }
.ips-badge { flex: none; margin: 2px 0; height: 22px; padding: 0 7px; border-radius: 7px; background: color-mix(in oklab, var(--ips-review) 12%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ips-review) 30%, transparent); color: var(--ips-wait); font-size: 12px; font-weight: 500; line-height: 22px; white-space: nowrap; animation: ips-swap .5s ${SOFT} both; }
.ips-tool:active, .ips-act:active { transform: scale(.95); }
@media (hover: hover) {
  .ips-tool:hover { background: color-mix(in oklab, var(--ips-fg) 7%, var(--ips-card)); }
  .ips-act:hover { background: color-mix(in oklab, var(--ips-fg) 84%, var(--ips-bg)); }
  .ips-label a { text-decoration-color: transparent; }
  .ips-label a:hover { color: var(--ips-fg); text-decoration-color: currentColor; }
  .ips-group:not([data-locked]) .ips-ghead:hover .ips-end { color: var(--ips-fg); }
}
.ips-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .ips, .ips *, .ips *::before, .ips *::after { animation-duration: .01s !important; animation-delay: 0s !important; transition-duration: .01s !important; transition-delay: 0s !important; }
  .ips-lock[data-nudge] { animation: none; }
}`;

const STATUS_TEXT: Record<ProgressStatus, string> = { todo: "To do: ", review: "In review: ", done: "Done: " };

const statusOf = (s: ProgressStep): ProgressStatus => (s.status === "done" || s.status === "review" ? s.status : "todo");
const hasTodo = (g: ProgressGroup) => !g.locked && g.steps.some((s) => statusOf(s) === "todo");
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The number on screen: counts to a new value in step with the bar. */
function useCount(target: number) {
  const [shown, setShown] = useState(target);
  const at = useRef(target);
  useEffect(() => {
    const from = at.current;
    if (from === target) return;
    const show = (n: number) => setShown((at.current = n));
    let raf = 0;
    let start = -1;
    const tick = (now: number) => {
      if (start < 0) start = now;
      const t = calm() ? 1 : Math.min(1, Math.max(0, (now - start) / PROGRESS_MS));
      show(Math.round(from + (target - from) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const wait = window.setTimeout(() => (raf = requestAnimationFrame(tick)), calm() ? 0 : PROGRESS_WAIT);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
  }, [target]);
  return shown;
}

/** Opens and closes to the real height of what is inside. Closed, it is out of reach for keys and screen readers. */
function Fold({ open, inMs, outMs, id, className, children }: { open: boolean; inMs: number; outMs: number; id?: string; className?: string; children: ReactNode }) {
  return (
    <div
      className={className ? `ips-fold ${className}` : "ips-fold"}
      id={id}
      data-open={open ? "" : undefined}
      inert={!open}
      style={{ "--ips-unfold": `${inMs}ms`, "--ips-shut": `${outMs}ms` } as CSSProperties}
    >
      <div className="ips-clip">{children}</div>
    </div>
  );
}

function Step({ step, index, actionLabel, reviewLabel, onAction }: { step: ProgressStep; index: number; actionLabel: string; reviewLabel: string; onAction: () => void }) {
  const status = statusOf(step);
  const text = step.action === true ? actionLabel : step.action;
  const row = useRef<HTMLLIElement>(null);
  const pressed = useRef(false);

  // The button stays a moment after its step is done, so it can leave instead of vanish.
  const [seen, setSeen] = useState(status);
  const [going, setGoing] = useState(false);
  if (seen !== status) {
    setSeen(status);
    setGoing(seen === "todo" && !!text);
  }
  useEffect(() => {
    if (!going) return;
    const t = window.setTimeout(() => setGoing(false), 220);
    return () => clearTimeout(t);
  }, [going]);

  // The button that was pressed goes away, so hand the keyboard to the next one (else to the group's own row).
  useEffect(() => {
    if (status === "todo" || !pressed.current) return;
    pressed.current = false;
    const group = row.current?.closest(".ips-group");
    const next = group?.querySelector<HTMLElement>(".ips-act:not([data-gone])") ?? group?.querySelector<HTMLElement>(".ips-ghead");
    next?.focus({ preventScroll: true });
  }, [status]);

  return (
    <li ref={row} className="ips-row" data-status={status} style={{ "--ips-i": index } as CSSProperties}>
      <span className="ips-icon" aria-hidden="true">
        <svg viewBox="0 0 20 20">
          <circle className="ips-disc" cx="10" cy="10" r={R} />
          <circle className="ips-dash" cx="10" cy="10" r={R} />
          <circle className="ips-draw" cx="10" cy="10" r={R} transform="rotate(-90 10 10)" />
          <path className="ips-check" d="M6.8 10.3L9 12.4L13.2 7.9" />
          <path className="ips-hands" d="M10 6V10L12.4 11.6" />
        </svg>
      </span>
      <span className="ips-label">
        <span className="ips-sr">{STATUS_TEXT[status]}</span>
        {step.href ? <a href={step.href}>{step.label}</a> : step.label}
      </span>
      {text && (status === "todo" || going) && (
        <button
          type="button"
          className="ips-act"
          data-gone={status !== "todo" ? "" : undefined}
          aria-label={`${text}: ${step.label}`}
          onClick={() => {
            if (status !== "todo") return;
            pressed.current = true;
            onAction();
          }}
        >
          {text}
        </button>
      )}
      {status === "review" && !going && <span className="ips-badge">{reviewLabel}</span>}
    </li>
  );
}

function Group({ group, index, open, swap, onToggle, children }: { group: ProgressGroup; index: number; open: boolean; swap: boolean; onToggle: () => void; children: ReactNode }) {
  const id = useId();
  const [nudge, setNudge] = useState(false);
  const locked = !!group.locked;
  const total = group.steps.length;
  const done = group.steps.filter((s) => statusOf(s) === "done").length;
  // Keeps the words of the lock while they fold away.
  const [note, setNote] = useState(group.locked);
  if (group.locked && note !== group.locked) setNote(group.locked);

  return (
    <div
      className="ips-group"
      data-open={open ? "" : undefined}
      data-locked={locked ? "" : undefined}
      data-full={total > 0 && done === total ? "" : undefined}
      style={{ "--ips-i": index } as CSSProperties}
    >
      <h3>
        <button
          type="button"
          className="ips-ghead"
          aria-expanded={locked ? undefined : open}
          aria-controls={locked ? undefined : id}
          aria-disabled={locked || undefined}
          aria-describedby={locked ? `${id}-note` : undefined}
          onClick={() => (locked ? setNudge(true) : onToggle())}
        >
          <span className="ips-gname">{group.title}</span>
          <span className="ips-count">
            <span className="ips-num" aria-hidden="true">
              {done}/{total}
            </span>
            <svg className="ips-tick" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <circle cx="10" cy="10" r={R} fill="currentColor" fillOpacity=".13" />
              <path d="M6.8 10.3L9 12.4L13.2 7.9" />
            </svg>
            <span className="ips-sr">{locked ? "" : `, ${done} of ${total} done`}</span>
          </span>
          <span className="ips-end" aria-hidden="true">
            <svg className="ips-chev" viewBox="0 0 24 24">
              <path d="M18 9L12 15L6 9" />
            </svg>
            <svg className="ips-lock" viewBox="0 0 24 24" data-nudge={nudge ? "" : undefined} onAnimationEnd={() => setNudge(false)}>
              <path className="ips-shackle" d="M16.5 9V6.5C16.5 4.01 14.49 2 12 2C9.51 2 7.5 4.01 7.5 6.5V9" />
              <path d="M12 14V17M4.27 18.84C4.49 20.52 5.88 21.82 7.56 21.9C8.98 21.97 10.42 22 12 22C13.58 22 15.02 21.97 16.44 21.9C18.12 21.82 19.51 20.52 19.73 18.84C19.88 17.75 20 16.64 20 15.5C20 14.36 19.88 13.25 19.73 12.16C19.51 10.48 18.12 9.18 16.44 9.1C15.02 9.03 13.58 9 12 9C10.42 9 8.98 9.03 7.56 9.1C5.88 9.18 4.49 10.48 4.27 12.16C4.12 13.25 4 14.36 4 15.5C4 16.64 4.12 17.75 4.27 18.84Z" />
            </svg>
          </span>
        </button>
      </h3>
      {note && (
        <Fold open={locked} inMs={OPEN_MS} outMs={CLOSE_MS} className="ips-why">
          <p className="ips-note" id={`${id}-note`}>
            {note}
          </p>
        </Fold>
      )}
      {/* While one group opens and another closes they share one speed, so the card never dips in between. */}
      <Fold id={id} open={open} inMs={OPEN_MS} outMs={swap ? OPEN_MS : CLOSE_MS}>
        <ul className="ips-steps">{children}</ul>
      </Fold>
    </div>
  );
}

export function ProgressShowcase({
  groups,
  onAction,
  variant = "bar",
  title = "Publish Checklist",
  color = "oklch(0.68 0.17 150)",
  reviewColor = "oklch(0.56 0.2 262)",
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  defaultGroup,
  open = true,
  onClose,
  actionLabel = "Mark as done",
  nextLabel = "Up next:",
  reviewLabel = "In review",
  doneLabel = "You're all set.",
  className,
  style,
}: ProgressShowcaseProps) {
  const bodyId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const list = Array.isArray(groups) ? groups : [];
  const steps = list.flatMap((g) => g.steps);
  const total = steps.length;
  const done = steps.filter((s) => statusOf(s) === "done").length;
  const complete = total > 0 && done === total;
  // Never says 100% before it is, or 0% once something is done.
  const percent = complete ? 100 : done ? Math.min(99, Math.max(1, Math.round((done / total) * 100))) : 0;
  const shown = useCount(percent);

  const [selfExpanded, setSelfExpanded] = useState(defaultExpanded);
  const expanded = total > 0 && (expandedProp ?? selfExpanded);
  const expand = (next: boolean) => {
    setSelfExpanded(next);
    onExpandedChange?.(next);
  };
  const expandRef = useRef(expand);
  useEffect(() => {
    expandRef.current = expand;
  });

  const [section, setSection] = useState<{ id: string | null; swap: boolean }>(() => ({
    id: defaultGroup ?? list.find(hasTodo)?.id ?? null,
    swap: false,
  }));
  const show = (id: string | null) => setSection((s) => ({ id, swap: !!id && !!s.id }));

  // The last step of the open group is done: rest a moment, then open the next group with something to do.
  // Only when the steps change, so a finished group someone opens to look at stays open.
  const state = list.map((g) => `${g.id}${g.locked ? "x" : ""}:${g.steps.map((s) => statusOf(s)[0]).join("")}`).join("|");
  const lastState = useRef<string | null>(null);
  const nextGroup = list.find(hasTodo)?.id;
  const current = list.find((g) => g.id === section.id);
  const spent = !!current && !hasTodo(current);
  useEffect(() => {
    const changed = lastState.current !== null && lastState.current !== state;
    lastState.current = state;
    if (!changed || !spent || !nextGroup) return;
    const t = window.setTimeout(() => show(nextGroup), ADVANCE_WAIT);
    return () => clearTimeout(t);
  }, [state, spent, nextGroup, section.id]);

  // Everything is done: let the last check and the full bar be seen, then fold to one line.
  const wasComplete = useRef(complete);
  useEffect(() => {
    if (wasComplete.current === complete) return;
    wasComplete.current = complete;
    if (!complete) return;
    const t = window.setTimeout(() => {
      if (scrollRef.current?.contains(document.activeElement)) toggleRef.current?.focus({ preventScroll: true });
      expandRef.current(false);
    }, FINISH_WAIT);
    return () => clearTimeout(t);
  }, [complete]);

  // On a short screen the groups scroll. The edge that still hides something fades out.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const read = () => {
      el.toggleAttribute("data-more-above", el.scrollTop > 2);
      el.toggleAttribute("data-more-below", el.scrollHeight - el.clientHeight - el.scrollTop > 2);
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  });

  // Closing plays its exit first, then the card leaves the page.
  const [closed, setClosed] = useState(false);
  if (closed && !open) setClosed(false);
  const wanted = open && !closed;
  const [present, setPresent] = useState(wanted);
  if (wanted && !present) setPresent(true);
  useEffect(() => {
    if (wanted || !present) return;
    const t = window.setTimeout(() => setPresent(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [wanted, present]);

  // Spoken when a step finishes, not on load.
  const [said, setSaid] = useState({ done, text: "" });
  if (said.done !== done) setSaid({ done, text: done > said.done ? (complete ? doneLabel : `${done} of ${total} steps done`) : "" });

  if (!present) return null;

  const upNext = list.filter((g) => !g.locked).flatMap((g) => g.steps).find((s) => statusOf(s) === "todo");
  const waiting = steps.find((s) => statusOf(s) === "review");
  const line = complete
    ? { key: "done", lead: "", text: doneLabel }
    : upNext
      ? { key: upNext.id, lead: nextLabel, text: upNext.label }
      : waiting
        ? { key: waiting.id, lead: `${reviewLabel}:`, text: waiting.label }
        : null;
  const next = line && (
    <p className="ips-next">
      {line.lead && <span>{line.lead}</span>}
      <b key={line.key}>{line.text}</b>
    </p>
  );
  const number = (
    <span className="ips-pct" aria-hidden="true">
      {shown}%
    </span>
  );
  const meter = {
    role: "progressbar",
    "aria-label": title,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": percent,
    "aria-valuetext": `${percent}%, ${done} of ${total} steps done`,
  };

  return (
    <aside
      className={`ips${className ? ` ${className}` : ""}`}
      aria-label={title}
      data-variant={variant}
      data-expanded={expanded ? "" : undefined}
      data-complete={complete ? "" : undefined}
      data-leaving={wanted ? undefined : ""}
      inert={!wanted}
      style={
        {
          "--ips-color": color,
          "--ips-review": reviewColor,
          "--ips-p": `${percent}%`,
          "--ips-n": percent / 100,
          "--ips-gap": total > 24 ? "1px" : total > 14 ? "2px" : "3px",
          ...style,
        } as CSSProperties
      }
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== "Escape" || !expanded) return;
        e.stopPropagation();
        expand(false);
        toggleRef.current?.focus({ preventScroll: true });
      }}
    >
      <style>{CSS}</style>
      <div className="ips-head">
        {variant === "ring" && (
          <div className="ips-ring" {...meter}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r={RING_R} />
              <circle className="ips-arc" data-zero={percent === 0 ? "" : undefined} cx="20" cy="20" r={RING_R} transform="rotate(-90 20 20)" />
              <path className="ips-win" d="M14.4 20.6L18.2 24.2L25.8 16.4" />
            </svg>
            {number}
          </div>
        )}
        <div className="ips-names">
          <p className="ips-title">{title}</p>
          {variant === "ring" && next}
        </div>
        {variant !== "ring" && number}
        <div className="ips-tools">
          {total > 0 && (
            <button
              ref={toggleRef}
              type="button"
              className="ips-tool"
              aria-label={`${expanded ? "Fold" : "Open"} ${title}`}
              aria-expanded={expanded}
              aria-controls={bodyId}
              onClick={() => expand(!expanded)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path className="ips-corner" d="M13.5 4.5H19.5V10.5" />
                <path className="ips-corner" d="M10.5 19.5H4.5V13.5" />
              </svg>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="ips-tool"
              aria-label={`Close ${title}`}
              onClick={() => {
                setClosed(true);
                onClose();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6L6 18M6 6L18 18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {variant !== "ring" && (
        <div className="ips-meter" {...meter}>
          {variant === "segments" ? (
            <div className="ips-segs">
              {list.map((g) =>
                g.steps.length ? (
                  <span key={g.id} data-locked={g.locked ? "" : undefined} style={{ flex: g.steps.length }}>
                    {g.steps.map((s) => (
                      <i key={s.id} className="ips-seg" data-status={statusOf(s)} />
                    ))}
                  </span>
                ) : null,
              )}
            </div>
          ) : (
            <div className="ips-bar">
              <div className="ips-fill" />
            </div>
          )}
        </div>
      )}

      {variant !== "ring" && next && (
        <Fold open={!expanded} inMs={FOLD_MS} outMs={FOLD_MS}>
          {next}
        </Fold>
      )}

      <Fold id={bodyId} open={expanded} inMs={UNFOLD_MS} outMs={FOLD_MS}>
        <div className="ips-scroll" ref={scrollRef}>
          {list.map((g, i) => (
            <Group
              key={g.id}
              group={g}
              index={i}
              open={section.id === g.id && !g.locked}
              swap={section.swap}
              onToggle={() => show(section.id === g.id ? null : g.id)}
            >
              {g.steps.map((s, k) => (
                <Step key={s.id} step={s} index={k} actionLabel={actionLabel} reviewLabel={reviewLabel} onAction={() => onAction?.(s.id, g.id)} />
              ))}
            </Group>
          ))}
        </div>
      </Fold>

      <span className="ips-sr" role="status">
        {said.text}
      </span>
    </aside>
  );
}
