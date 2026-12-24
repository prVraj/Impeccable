"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ProgressShowcase, type ProgressGroup, type ProgressShowcaseProps, type ProgressStatus } from "./progress-showcase";

type Variant = NonNullable<ProgressShowcaseProps["variant"]>;

/** Where the demo starts: 4 of 10 steps done, one waiting for a review, the last group locked. */
const START: Record<string, ProgressStatus> = { pick: "done", install: "done", review: "review", brand: "done", dark: "done" };

function groupsFrom(status: Record<string, ProgressStatus>): ProgressGroup[] {
  const at = (id: string) => status[id] ?? "todo";
  const approved = at("review") === "done";
  return [
    {
      id: "start",
      title: "Add your first item",
      steps: [
        { id: "pick", label: "Pick a component", status: at("pick"), href: "/components" },
        { id: "install", label: "Copy its install command", status: at("install") },
        { id: "review", label: "Design review", status: at("review") },
      ],
    },
    {
      id: "blend",
      title: "Make it yours",
      steps: [
        { id: "brand", label: "Match your brand color", status: at("brand") },
        { id: "prompt", label: "Run the Blend prompt", status: at("prompt"), action: true },
        { id: "dark", label: "Check dark mode", status: at("dark") },
      ],
    },
    {
      id: "test",
      title: "Test it with humans",
      steps: [
        { id: "phone", label: "Try it on a phone", status: at("phone"), action: true },
        { id: "calm", label: "Try reduced motion", status: at("calm"), action: true },
        { id: "keys", label: "Try the keyboard", status: at("keys"), action: true },
      ],
    },
    {
      id: "ship",
      title: "Go live",
      locked: approved ? undefined : "Unlocks once the design review is approved",
      steps: [{ id: "publish", label: "Ship it to humans", status: at("publish"), action: "Publish" }],
    },
  ];
}

const BEFORE_REVIEW = ["prompt", "phone", "calm", "keys"];

/** The demo's own state. When everything before it is done, the review gets approved and the last group unlocks. */
export function useSteps() {
  const [status, setStatus] = useState(START);
  const finish = useCallback((id: string) => setStatus((s) => ({ ...s, [id]: "done" })), []);
  const ready = BEFORE_REVIEW.every((id) => status[id] === "done") && status.review !== "done";
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => finish("review"), 1500);
    return () => clearTimeout(t);
  }, [ready, finish]);
  return { groups: groupsFrom(status), finish };
}

const PILL = "card press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-[var(--fg)]";

/** The corner the card opens in: the page's own bottom right, 24px in (16px on a phone), above the page and under its menus. In fullscreen it sits on top of the preview. */
const CORNER_CSS = `
.ips-demo-corner { position: fixed; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); z-index: 45; width: min(344px, calc(100vw - 32px)); outline: none; }
@media (min-width: 640px) { .ips-demo-corner { right: 24px; bottom: 24px; } }
body:has([aria-label="Close fullscreen"]) .ips-demo-corner { z-index: 71; }
.ips-demo-label { grid-area: 1 / 1; justify-self: center; white-space: nowrap; transition: opacity .32s .1s ease-out, transform .42s .06s cubic-bezier(.22, 1, .36, 1), filter .32s .1s ease-out; }
.ips-demo-label[aria-hidden="true"] { opacity: 0; transform: translateY(var(--y)); filter: blur(3px); transition: opacity .14s ease-in, transform .16s ease-in, filter .14s ease-in; }
/* One column as wide as the button's words, not as the longest ones, so both labels sit in its middle. */
.ips-demo-size { display: grid; grid-template-columns: minmax(0, 1fr); transition: width .42s cubic-bezier(.22, 1, .36, 1); }
@media (prefers-reduced-motion: reduce) { .ips-demo-label, .ips-demo-label[aria-hidden="true"], .ips-demo-size { transition: none; } }`;

/** What is open right now. Picking another type starts the preview again, so the new one looks here to open too. Reset (same type) starts closed. */
let live: { open: boolean; type?: Variant } = { open: false };

/** The preview: a picture of the folded card, and one button that opens the real one in the corner of the page and closes it again. `type` comes from the Type dropdown. */
export function ProgressShowcaseDemo({ type = "bar" }: { type?: Variant }) {
  const { groups, finish } = useSteps();
  const [open, setOpen] = useState(() => live.open && live.type !== type);
  const [used, setUsed] = useState(open); // opened once, so the card has a place on the page
  useEffect(() => {
    live = { open, type };
    return () => {
      live = { open: false };
    };
  }, [open, type]);
  const button = useRef<HTMLButtonElement>(null);
  const corner = useRef<HTMLDivElement>(null);
  const byKey = useRef(false);

  // The button is as wide as the words it shows, so it can glide from one to the other.
  const openWords = useRef<HTMLSpanElement>(null);
  const closeWords = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<[number, number]>();
  useEffect(() => {
    const read = () => setWidths([openWords.current?.offsetWidth ?? 0, closeWords.current?.offsetWidth ?? 0]);
    const ro = new ResizeObserver(read);
    if (openWords.current) ro.observe(openWords.current);
    if (closeWords.current) ro.observe(closeWords.current);
    return () => ro.disconnect();
  }, []);

  // Opened with the keyboard: the card is at the end of the page, so the focus goes there with it.
  useEffect(() => {
    if (open && byKey.current) corner.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="card flex min-h-80 flex-col items-center justify-center rounded-2xl px-5 py-12 @min-[40rem]:min-h-96" style={{ gap: 28 }}>
      {/* Only a picture, so keys and screen readers skip it. It keeps the same progress as the open card, and a click on it opens that one too. */}
      <div
        aria-hidden="true"
        className="flex w-full justify-center"
        onClick={() => {
          byKey.current = false;
          setUsed(true);
          setOpen(true);
        }}
      >
        <div inert className="w-full" style={{ maxWidth: 344 }}>
          <ProgressShowcase groups={groups} variant={type} expanded={false} />
        </div>
      </div>
      <button
        ref={button}
        type="button"
        aria-label={open ? "Close checklist" : "Open checklist"}
        className={PILL}
        onClick={(e) => {
          byKey.current = e.detail === 0;
          setUsed(true);
          setOpen(!open);
        }}
      >
        <span className="ips-demo-size" style={{ width: widths?.[open ? 1 : 0] }}>
          <span ref={openWords} className="ips-demo-label" aria-hidden={open} style={{ "--y": "-6px" } as CSSProperties}>
            Open checklist
          </span>
          <span ref={closeWords} className="ips-demo-label" aria-hidden={!open} style={{ "--y": "6px" } as CSSProperties}>
            Close
          </span>
        </span>
      </button>
      <style>{CORNER_CSS}</style>
      {used &&
        createPortal(
          <div ref={corner} tabIndex={-1} className="ips-demo-corner" style={{ pointerEvents: open ? undefined : "none" }}>
            <ProgressShowcase
              groups={groups}
              onAction={finish}
              variant={type}
              defaultExpanded
              open={open}
              onClose={() => {
                setOpen(false);
                // Its close button is gone, so the focus moves back to the one that opens it.
                button.current?.focus({ preventScroll: true });
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

const TYPES: { id: Variant; label: string; code: string }[] = [
  { id: "bar", label: "Bar", code: 'variant="bar"' },
  { id: "segments", label: "Segments", code: 'variant="segments"' },
  { id: "ring", label: "Ring", code: 'variant="ring"' },
];

/** The three ways to show progress, folded, under each other. Each one opens and works on its own. */
export function ProgressShowcaseTypesDemo() {
  return (
    <div className="card flex flex-col items-center rounded-2xl px-4 py-12" style={{ gap: 36 }}>
      {TYPES.map((t) => (
        <TypeRow key={t.id} {...t} />
      ))}
    </div>
  );
}

function TypeRow({ id, label, code }: { id: Variant; label: string; code: string }) {
  const { groups, finish } = useSteps();
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ProgressShowcase groups={groups} onAction={finish} variant={id} />
      <span className="text-label-13 text-[var(--muted)]">
        {label} · <code className="font-mono text-code-12">{code}</code>
      </span>
    </div>
  );
}
