// /pricing: what is free, the membership, the paid templates and short answers. A plain working page
// for now; the final look comes later. Prices are shown from lib/pro.ts and charged by the payment
// service, so the two must match. The answers must match content/legal/.

import type { ReactNode } from "react";
import { BuyButton } from "@/components/site/account/buy-button";
import { ProChoice } from "@/components/site/account/pro-choice";
import { Button } from "@/components/site/button";
import { DocsLayout } from "@/components/site/docs-layout";
import Link from "@/components/site/link";
import { SiteFooter } from "@/components/site/site-footer";
import { MEMBERSHIP, PRICES, PRO_ITEMS } from "@/lib/pro";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

export const metadata = pageMetadata({
  title: `Pricing: Free React Components and Pro | ${SITE.name}`,
  description: "Everything free stays free. Pro is a monthly or yearly membership for Pro components, and each Pro template is a one-time purchase.",
  path: "/pricing",
});

const CSS = `
.price-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); margin-top: 48px; }
.price-card { display: flex; flex-direction: column; padding: 24px; border-radius: 16px; }
.price-buy { margin-top: auto; padding-top: 24px; min-height: 116px; }
.price-faq { display: grid; gap: 32px 40px; margin-top: 24px; }
@media (min-width: 40rem) { .price-faq { grid-template-columns: 1fr 1fr; } }
`;
const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";

function Plan({ name, price, per, text, children }: { name: string; price?: string; per: string; text: string; children: ReactNode }) {
  return (
    <section className="card price-card" aria-label={name}>
      <h2 className="text-heading-20">{name}</h2>
      <p className="mt-3 flex flex-wrap items-baseline gap-2">
        {price && <span className="text-heading-32 tabular-nums">{price}</span>}
        <span className="text-copy-14 text-[var(--muted)]">{per}</span>
      </p>
      <p className="mt-3 text-copy-14 text-pretty text-[var(--muted)]">{text}</p>
      <div className="price-buy">{children}</div>
    </section>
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

export default function PricingPage() {
  const paid = TEMPLATES.filter((t) => t.pro);
  return (
    <DocsLayout page="/pricing" wide sections={[]}>
      <style>{CSS}</style>
      <div className="mt-4">
        <h1 className="text-heading-32 text-balance sm:text-heading-40">Pricing</h1>
        <p className="mt-4 max-w-2xl text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">
          Everything free stays free. Pro adds more for people who want it.
        </p>
      </div>

      <div className="price-grid">
        <Plan name="Free" price="$0" per="forever" text="The whole free library: components, animations, prompts and free templates. MIT license, no account needed.">
          <Button href="/components" hierarchy="secondary">
            See all components
          </Button>
        </Plan>
        <Plan
          name="Pro"
          price={PRICES[MEMBERSHIP]}
          per={PRICES[MEMBERSHIP] ? `a month, or ${PRICES[`${MEMBERSHIP}-year`]} a year, plus local tax` : "Monthly or yearly. See the price at checkout."}
          text={
            PRO_ITEMS.length
              ? "Every Pro component with its code and prompts, for as long as you’re a member. Cancel any time."
              : "Every Pro component with its code and prompts, for as long as you’re a member. The first ones are still being made."
          }
        >
          <ProChoice back="/pricing" />
        </Plan>
        {paid.map((t) => (
          <Plan
            key={t.slug}
            name={`${t.name} template`}
            price={PRICES[t.slug]}
            per={PRICES[t.slug] ? "once, plus local tax" : "One-time payment. See the price at checkout."}
            text={t.description}
          >
            <div className="flex flex-wrap gap-3">
              <BuyButton product={t.slug} label={`Buy ${t.name}`} back="/pricing" size="md" align="left" />
              <Button href={`/templates/${t.slug}`} hierarchy="tertiary">
                See it
              </Button>
            </div>
          </Plan>
        ))}
      </div>

      <section className="mt-20" aria-labelledby="questions">
        <h2 id="questions" className="text-heading-24">
          Questions
        </h2>
        <div className="price-faq">
          <Answer q="Can I cancel any time?">
            Yes, from{" "}
            <Link href="/account" className={LINK}>
              your account
            </Link>
            . You keep Pro until the end of the month or year you paid for, and it doesn’t renew after that.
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
            As many of your own and your clients’ projects as you like, paid or not. You can’t resell or share the source code. Read the{" "}
            <Link href="/license" className={LINK}>
              Pro License
            </Link>
            .
          </Answer>
          <Answer q="What do I keep if I cancel?">
            Every Pro component you downloaded while you were a member, forever. Templates you bought are always yours, with updates.
          </Answer>
        </div>
      </section>
      <div className="mt-20">
        <SiteFooter />
      </div>
    </DocsLayout>
  );
}
