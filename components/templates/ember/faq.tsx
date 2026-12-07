"use client";

import { useId, useState } from "react";
import { ArrowDown01Icon } from "@/components/site/hugeicons";
import { Badge } from "./parts";
import { Letters, Reveal } from "./reveal";

const FAQS = [
  { q: "Is Ember free?", a: "Yes. Ember is open source under MIT, for personal and commercial work." },
  { q: "What is an Install prompt?", a: "A ready prompt for your coding agent. It adds the file, its styles and a demo." },
  { q: "What is a Blend prompt?", a: "A prompt that reads your colors, type and spacing, and fits the piece to them." },
  { q: "Do I need any animation package?", a: "No. Each piece imports only React, with its motion written inside." },
  { q: "Does it work on phones?", a: "Yes. Phones skip hover effects; every piece works with tap or drag." },
  { q: "Does each piece follow light and dark mode?", a: "Yes. Every piece follows your site's theme, light and dark." },
];

/** Opens slow (height and fade, 450ms), closes fast (200ms). One open at a time. */
export function Faq() {
  const [open, setOpen] = useState(-1);
  const base = useId();
  return (
    <section className="lp-sec" aria-labelledby="lp-faq">
      <div className="lp-frame lp-faq">
        <Reveal className="lp-faq-head">
          <Badge text="FAQs" />
          <Letters as="h2" id="lp-faq" text="Frequently asked questions" className="lp-h2" start={120} />
        </Reveal>
        <Reveal as="ul" className="lp-faq-list">
          {FAQS.map((f, i) => {
            const on = open === i;
            const b = `${base}-b${i}`;
            const r = `${base}-r${i}`;
            return (
              <li key={f.q} className="lp-faq-item lp-rise" data-open={on ? "" : undefined} style={{ ["--d" as string]: `${i * 70}ms` }}>
                <h3 className="lp-faq-q">
                  <button id={b} type="button" aria-expanded={on} aria-controls={r} onClick={() => setOpen(on ? -1 : i)}>
                    <span className="lp-h3">{f.q}</span>
                    <ArrowDown01Icon size={20} className="lp-faq-chev" />
                  </button>
                </h3>
                <div id={r} role="region" aria-labelledby={b} className="lp-faq-a" inert={!on}>
                  <div>
                    <p className="lp-body">{f.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </Reveal>
      </div>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
