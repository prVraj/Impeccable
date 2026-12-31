// /orders: where the payment page sends people afterwards, and the page for a key later on. There are no
// accounts: the key is all a buyer needs (components/site/pro/key-panel.tsx).

import type { ReactNode } from "react";
import { Button } from "@/components/site/button";
import { Header } from "@/components/site/header";
import { KeyPanel } from "@/components/site/pro/key-panel";
import { SiteFooter } from "@/components/site/site-footer";
import { ORDERS_LINK } from "@/lib/buy";
import { PLANS } from "@/lib/pro";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

const EMAIL = "vrajsensei@gmail.com";

export const metadata = {
  ...pageMetadata({
    title: `Your Key and Orders | ${SITE.name}`,
    description: "Use your Pro key, see what it opens, find a receipt or cancel.",
    path: "/orders",
  }),
  robots: { index: false, follow: true },
};

const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";
const CSS = `
.steps { display: grid; margin-top: 16px; }
.steps li { display: flex; gap: 16px; padding-block: 20px; border-top: 1px dashed color-mix(in srgb, var(--fg) 14%, transparent); }
.steps-n { display: grid; place-items: center; flex-shrink: 0; width: 28px; height: 28px; border-radius: 999px;
  color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.dark .steps-n { color: var(--brand-300); }
`;

const STEPS: [string, ReactNode][] = [
  ["Copy your key", "It comes by email, to the address you typed on the payment page. You also find it under your orders, at the end of this page."],
  ["Use it once", "Paste it above, or in the box that comes up when you ask for a Pro item’s code. This device remembers it."],
  [
    "Take what you need",
    `Monthly opens ${PLANS.monthly.limit!.items} items and ${PLANS.monthly.limit!.templates} page templates a month, on one device. Lifetime opens everything, on two devices. Templates come as a zip.`,
  ],
  [
    "On Lifetime, connect GitHub too",
    "Open your orders at the end of this page and press Connect next to Pro Members. You then get an invite to the private repo, to read and pull every update. Accept it on GitHub.",
  ],
];

export default function OrdersPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <style>{CSS}</style>
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
        <KeyPanel />

        <section className="mt-16" aria-labelledby="how">
          <h2 id="how" className="text-heading-24">
            How it works
          </h2>
          <ol className="steps">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="steps-n text-label-13 font-semibold tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-heading-16">{title}</h3>
                  <p className="mt-1 text-copy-14 text-pretty text-[var(--muted)]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12" aria-labelledby="find">
          <h2 id="find" className="text-heading-24">
            Receipts, lost keys and canceling
          </h2>
          <p className="mt-3 text-copy-16 text-pretty text-[var(--muted)]">
            {ORDERS_LINK ? "Type the email you paid with, and you get a link to your key, your receipts and your membership. " : ""}
            Lost your key, or something not working? Write to{" "}
            <a href={`mailto:${EMAIL}`} className={LINK}>
              {EMAIL}
            </a>{" "}
            from the address you paid with.
          </p>
          {ORDERS_LINK ? (
            <div className="mt-6">
              <Button href={ORDERS_LINK} hierarchy="secondary" size="lg">
                Open my orders
              </Button>
            </div>
          ) : null}
        </section>
      </main>
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
        <SiteFooter />
      </div>
    </div>
  );
}
