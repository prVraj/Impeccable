"use client";

/** FAQ: one question open at a time (the first on load). Opens slow (450ms), closes fast (200ms). */

import { useState, type CSSProperties } from "react";
import { HelpCircleIcon } from "./icons";
import { Intro, Section } from "./parts";
import { Reveal } from "./reveal";

const FAQS = [
  { q: "How fast can we start?", a: "Usually within two weeks. We start with a short discovery so the first sprint is already useful." },
  { q: "Do you work with our own team?", a: "Yes. Most of our clients have in-house teams; we join them, share the work and leave them stronger." },
  { q: "Which tech do you use?", a: "Whatever fits your scale and your rules. We work inside your cloud and your tools." },
  { q: "Who owns the code and designs?", a: "You do, from day one. Everything lives in your accounts." },
  { q: "How do you keep things secure?", a: "Security reviews, access controls and audits are part of every sprint." },
  { q: "What happens after launch?", a: "We can stay on to measure, improve and grow the product, or hand it over cleanly." },
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq" className="nf-faq" label="nf-faq-h">
      <Intro id="nf-faq-h" badge="FAQ" icon={<HelpCircleIcon size={14} />} title="Questions, answered." />
      <Reveal as="ul" className="nf-faq-list">
        {FAQS.map((f, i) => {
          const on = open === i;
          return (
            <li key={f.q} className="nf-faq-item nf-rise8" data-open={on ? "" : undefined} style={{ "--d": `${i * 60}ms` } as CSSProperties}>
              <h3 className="nf-faq-h">
                <button type="button" className="nf-faq-q" aria-expanded={on} aria-controls={`nf-faq-${i}`} id={`nf-faq-q-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                  <span>{f.q}</span>
                  <span className="nf-pm" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </button>
              </h3>
              <div id={`nf-faq-${i}`} role="region" aria-labelledby={`nf-faq-q-${i}`} className="nf-faq-a" inert={!on}>
                <div className="nf-faq-a-in">
                  <p className="nf-body">{f.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </Reveal>
    </Section>
  );
}
