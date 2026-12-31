// /pricing: three cards in one row (Free, Monthly, Lifetime), then short answers. Names, prices and limits come from
// lib/pro.ts; the payment service charges its own prices, so the two must match. The answers must match
// content/legal/. Same frame as the home page: top bar, the page, the footer.

import type { ReactNode } from "react";
import { BuyButton } from "@/components/site/pro/buy-button";
import { Button } from "@/components/site/button";
import { Header } from "@/components/site/header";
import { Tick02Icon } from "@/components/site/hugeicons";
import Link from "@/components/site/link";
import { SiteFooter } from "@/components/site/site-footer";
import { PLANS, type PlanId } from "@/lib/pro";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: `Pricing: Free React Components and Pro | ${SITE.name}`,
  description: `The free library stays free. Pro is ${PLANS.monthly.price} a month for ${PLANS.monthly.limit!.items} Pro items and ${PLANS.monthly.limit!.templates} templates, or ${PLANS.lifetime.price} once for everything, for life.`,
  path: "/pricing",
});

const MONTH = PLANS.monthly.limit!;

/* Plain CSS, so a running pnpm dev picks it up. */
const CSS = `
.plans { display: grid; gap: 20px; margin: 64px auto 0; max-width: 72rem; align-items: stretch; }
@media (min-width: 64rem) { .plans { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; } }
@media (min-width: 48rem) and (max-width: 63.99rem) { .plans { max-width: 30rem; } }
.plan { position: relative; display: flex; flex-direction: column; border-radius: 20px; text-align: center; }
.plan-body { flex: 1; padding: 40px 28px 32px; }
@media (min-width: 40rem) { .plan-body { padding: 44px 36px 32px; } }
.plan-action { padding: 0 28px 28px; }
@media (min-width: 40rem) { .plan-action { padding: 0 36px 32px; } }
.plan-action .btn { width: 100%; }
/* Free: what everyone already has, so its button is only an outline and can't be pressed. */
.plan-free .btn:disabled { background: none; box-shadow: none; border-color: var(--line); color: var(--muted); opacity: 1; }
.plan-list { display: grid; gap: 14px; margin: 32px auto 0; max-width: 20rem; text-align: left; }
.plan-list li { display: flex; align-items: flex-start; gap: 12px; }
.plan-tick { display: grid; place-items: center; flex-shrink: 0; width: 24px; height: 24px; border-radius: 999px;
  color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
/* Lifetime: a hand-written note above the card's top right corner. */
.plan-note { position: absolute; right: 12px; bottom: calc(100% - 12px); display: flex; align-items: flex-start; gap: 2px;
  color: var(--accent); pointer-events: none; white-space: nowrap; }
.plan-note-arrow { order: -1; margin-top: 6px; }
.plans-gap { display: flex; margin-top: 32px; }
.plans-gap > .plan { flex: 1; }
@media (min-width: 64rem) { .plans-gap { margin-top: 0; } }
.price-faq { display: grid; gap: 32px 40px; margin-top: 24px; }
@media (min-width: 40rem) { .price-faq { grid-template-columns: 1fr 1fr; } }
`;
const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";

function List({ items }: { items: string[] }) {
  return (
    <ul className="plan-list text-copy-16 text-[var(--muted)]">
      {items.map((t) => (
        <li key={t}>
          <span className="plan-tick" aria-hidden="true">
            <Tick02Icon size={14} strokeWidth={2} />
          </span>
          <span className="pt-0.5">{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Answer({ q, children }: { q: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-heading-16">{q}</h3>
      <p className="mt-2 text-copy-14 text-pretty text-[var(--muted)]">{children}</p>
    </div>
  );
}

const FREE = ["Every free component, section and animation", "Install and Blend prompts for your AI tool", "Free page templates", "MIT license: use it anywhere", "No account needed"];

const PRO: Record<PlanId, { say: string; list: string[] }> = {
  monthly: {
    say: "Take what you need, month by month.",
    list: [
      `${MONTH.items} Pro components, backgrounds, animations and more every month`,
      `${MONTH.templates} Pro page templates every month, as a zip`,
      "The code and both prompts",
      "What you take is yours to keep",
      "One device, cancel any time",
    ],
  },
  lifetime: {
    say: "Pay once. Everything, for good.",
    list: [
      "Every Pro component and template, no limit",
      "Everything new we add, included",
      "Read access to the private GitHub repo",
      "Every update, ready to pull",
      "Two devices",
    ],
  },
};

/** A loose pen stroke curling down toward the card, drawn once in the brand color. */
function Scribble() {
  return (
    <svg className="plan-note-arrow" width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
      <path d="M52 6C38 4 22 8 15 20C11 27 11 33 13 39" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 31C9 34 11 37 13 40C16 37 19 34 22 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProPlan({ id }: { id: PlanId }) {
  const plan = PLANS[id];
  const best = id === "lifetime";
  return (
    <section className="plan card" aria-labelledby={`plan-${id}`}>
      {best ? (
        <p className="plan-note text-label-14 font-semibold">
          Best value
          <Scribble />
        </p>
      ) : null}
      <div className="plan-body">
        <h2 id={`plan-${id}`} className="text-heading-20 text-[var(--accent)]">
          {plan.name}
        </h2>
        <p className="mt-3 text-heading-48 tabular-nums">
          {plan.price} <span className="text-copy-16 font-normal text-[var(--muted)]">{plan.per}</span>
        </p>
        <p className="mt-2 text-copy-16 text-pretty text-[var(--muted)]">{PRO[id].say}</p>
        <List items={PRO[id].list} />
      </div>
      <div className="plan-action">
        <BuyButton plan={id} label={`Get ${plan.name}`} hierarchy={best ? "primary" : "secondary"} />
      </div>
    </section>
  );
}

export default function PricingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <style>{CSS}</style>
      <Header />
      <main className="relative flex-1">
        <div className="dots fade-edges pointer-events-none absolute inset-x-0 top-0 h-[32rem]" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-heading-40 text-balance sm:text-heading-48">Free stays free</h1>
            <p className="mt-4 text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">
              Pro opens the code of the pieces marked Pro. You can try every one of them before you pay.
            </p>
          </div>

          <div className="plans">
            <section className="plan plan-free card" aria-labelledby="plan-free">
              <div className="plan-body">
                <h2 id="plan-free" className="text-heading-20 text-[var(--accent)]">
                  Free
                </h2>
                <p className="mt-3 text-heading-48 tabular-nums">$0</p>
                <p className="mt-2 text-copy-16 text-pretty text-[var(--muted)]">Everything not marked Pro.</p>
                <List items={FREE} />
              </div>
              <div className="plan-action">
                <Button hierarchy="secondary" size="lg" disabled>
                  Currently active
                </Button>
              </div>
            </section>
            <ProPlan id="monthly" />
            <div className="plans-gap">
              <ProPlan id="lifetime" />
            </div>
          </div>

          <section className="mx-auto mt-24 max-w-[72rem]" aria-labelledby="questions">
            <h2 id="questions" className="text-heading-24">
              Questions
            </h2>
            <div className="price-faq">
              <Answer q="How do I get the code after I pay?">
                You get a key by email. Paste it once, and the code, prompts and downloads of Pro items open on this site. No account, no
                password.
              </Answer>
              <Answer q="What counts toward my month?">
                Each different Pro piece you open. Components, backgrounds, animations, interactions and sections share the {MONTH.items}.
                Page templates have their own {MONTH.templates}. Opening the same one again that month is free. Both counts start again every
                month from the day you first use your key.
              </Answer>
              <Answer q="How do updates reach me?">
                Lifetime has the private GitHub repo, so you pull them. On Monthly, open the item again while your membership runs.
              </Answer>
              <Answer q="What do I keep if I cancel Monthly?">
                Everything you took, forever. Your key works until the end of the month you paid for, and then it stops. Cancel from{" "}
                <Link href="/orders" className={LINK}>
                  your orders
                </Link>
                .
              </Answer>
              <Answer q="I have a new computer. Now what?">
                Paste your key there and choose “Use it here instead”. It moves over from the old one.
              </Answer>
              <Answer q="Can I get a refund?">
                Code can’t be returned, so there are no refunds, except when you were charged twice. If something doesn’t work, we fix it.
                The{" "}
                <Link href="/refunds" className={LINK}>
                  refund policy
                </Link>{" "}
                has the details.
              </Answer>
              <Answer q="What can I build with it?">
                As many of your own and your clients’ projects as you like, paid or not. You can’t resell or share the source code. Read
                the{" "}
                <Link href="/license" className={LINK}>
                  Pro License
                </Link>
                .
              </Answer>
              <Answer q="Is tax included?">
                No. Local tax, such as GST or VAT, is added on the payment page where it applies, and you see the total before you pay.
              </Answer>
            </div>
          </section>
        </div>
      </main>
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
        <SiteFooter />
      </div>
    </div>
  );
}
