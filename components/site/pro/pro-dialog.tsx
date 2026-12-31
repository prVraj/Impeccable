"use client";

// The Pro pop-up. Someone asks for a Pro item's code: it shows the two plans and "I have a key". With a
// key it asks before it counts an item, or says the month is used up. Rendered once in app/layout.tsx;
// askForPro() in ./key opens it. A native dialog: it keeps the keyboard inside, Esc closes it, and it sits
// above everything. In calm, out fast.

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/site/button";
import { Cancel01Icon } from "@/components/site/hugeicons";
import Link from "@/components/site/link";
import { kindOf, PLANS } from "@/lib/pro";
import { COMPONENTS } from "@/lib/site";
import { BuyButton } from "./buy-button";
import { ASK_EVENT, download, isOpen, left, monthWords, openItem, readKey, useKey, type Ask, type Failure } from "./key";
import { KeyForm } from "./key-form";

const OUT_MS = 130;
const MONTH = PLANS.monthly.limit!;

export function ProDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const onAsk = (e: Event) => {
      void readKey();
      setClosing(false);
      setAsk((e as CustomEvent<Ask>).detail);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!ask || !d || d.open) return;
    d.showModal();
    // Hold the page still behind it, without a jump where the scrollbar was.
    const body = document.body.style;
    const before = { overflow: body.overflow, paddingRight: body.paddingRight };
    const bar = window.innerWidth - document.documentElement.clientWidth;
    body.overflow = "hidden";
    if (bar > 0) body.paddingRight = `${bar}px`;
    return () => {
      body.overflow = before.overflow;
      body.paddingRight = before.paddingRight;
    };
  }, [ask]);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(
      () => {
        ref.current?.close();
        setAsk(null);
        setClosing(false);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : OUT_MS,
    );
  }, []);

  if (!ask) return null;
  return (
    <dialog
      ref={ref}
      className="pro-dialog"
      data-closing={closing || undefined}
      aria-labelledby="pro-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="pro-sheet">
        <button type="button" className="pro-x press" aria-label="Close" onClick={close}>
          <Cancel01Icon size={18} />
        </button>
        <Inside ask={ask} close={close} />
      </div>
    </dialog>
  );
}

function Inside({ ask, close }: { ask: Ask; close: () => void }) {
  const { item } = ask;
  const name = ask.name ?? COMPONENTS.find((c) => c.slug === item)?.name;
  const key = useKey();
  const room = left(key, item ? kindOf(item) : "items");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);
  const template = item && kindOf(item) === "templates" ? item : undefined;
  const what = name ?? "this item";

  // A key that opens it already: nothing to ask. (Right after a Lifetime key was typed, or it was opened elsewhere.)
  const done = !!item && isOpen(key, item);
  useEffect(() => {
    if (!done) return;
    if (template) download(template);
    close();
  }, [done, template, close]);

  if (key.status === "on" && room) {
    const open = async () => {
      if (!item) return close();
      setBusy(true);
      setFailed(await openItem(item));
      setBusy(false);
    };
    return (
      <>
        <Title text={item ? `${monthWords(key, item).counts}, and opening it again this month is free.` : ""}>
          {template ? `Download ${what}?` : `Open ${what}?`}
        </Title>
        <div className="pro-go">
          <Button size="lg" onClick={open} loading={busy} loadingText="Opening">
            {template ? "Download the zip" : "Open the code"}
          </Button>
        </div>
        <p role="status" className="key-say text-copy-14 text-[var(--muted)]">
          {failed?.error}
        </p>
      </>
    );
  }

  if (key.status === "on") {
    return (
      <>
        <Title text={monthWords(key, item ?? "").used}>
          This month is used up
        </Title>
        <div className="pro-go">
          <BuyButton plan="lifetime" label={`Get Lifetime for ${PLANS.lifetime.price}`} hierarchy="primary" from={name} />
        </div>
      </>
    );
  }

  return (
    <>
      <Title
        text={
          key.status === "off"
            ? "Your key has stopped, because the membership ended or was refunded. Pick a plan to go on."
            : `The preview is open to everyone. The code of ${what} comes with Pro, and so does everything else in it.`
        }
      >
        Get the code with Pro
      </Title>
      <div className="pro-plans">
        <Choice
          id="monthly"
          lines={[`${MONTH.items} components, backgrounds, animations and more every month`, `${MONTH.templates} page templates every month, as a zip`, "One device", "Cancel any time"]}
          from={name}
        />
        <Choice id="lifetime" lines={["Everything, with no limit", "Everything we add later", "Read access to the private GitHub repo", "Two devices"]} from={name} />
      </div>
      <div className="pro-have">
        <KeyForm onDone={item ? undefined : close} />
      </div>
      <p className="text-copy-13 text-[var(--muted)]">
        Your key comes by email right after you pay. Lost it? See{" "}
        <Link href="/orders" className="key-link" onClick={close}>
          your orders
        </Link>
        .
      </p>
    </>
  );
}

function Title({ children, text }: { children: string; text: string }) {
  return (
    <div className="pro-title">
      <h2 id="pro-dialog-title" className="text-heading-20 text-balance">
        {children}
      </h2>
      <p className="mt-2 text-copy-14 text-pretty text-[var(--muted)]">{text}</p>
    </div>
  );
}

function Choice({ id, lines, from }: { id: "monthly" | "lifetime"; lines: string[]; from?: string }) {
  const plan = PLANS[id];
  return (
    <section className="pro-plan" aria-labelledby={`pro-${id}`}>
      <h3 id={`pro-${id}`} className="text-label-14 font-semibold">
        {plan.name}
      </h3>
      <p className="mt-2 text-heading-32 tabular-nums">
        {plan.price} <span className="text-copy-14 font-normal text-[var(--muted)]">{plan.per}</span>
      </p>
      <ul className="mt-3 grid flex-1 gap-1.5 text-copy-14 text-[var(--muted)]">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <div className="pro-buy">
        <BuyButton plan={id} label={`Get ${plan.name}`} hierarchy={id === "lifetime" ? "primary" : "secondary"} from={from} />
      </div>
    </section>
  );
}
