"use client";

/**
 * The final call to action: a big mesh panel (the brand moment, so its clouds drift a little more),
 * the heading, one line, the page's own primary button (the same "Book a call" as the hero and nav)
 * and a quiet email link.
 * The email is Vraj's own (user rule, 2026-12-06): every template that shows a contact email uses it.
 */

import type { CSSProperties } from "react";
import Link from "@/components/site/link";
import { Btn, Section } from "./parts";
import { Mesh, PALETTE } from "./mesh";
import { Reveal, Words } from "./reveal";

const EMAIL = "vrajsensei@gmail.com";

export function Cta() {
  return (
    <Section id="contact" className="nf-cta" label="nf-cta-h">
      <Reveal className="nf-cta-wrap">
        <div className="nf-panel-rise" style={{ "--d": "0ms" } as CSSProperties}>
          <Mesh palette={[PALETTE.sage, PALETTE.mist, PALETTE.lilac, PALETTE.peach]} drift={0.85} grain={0.07} className="nf-cta-panel">
            <Words id="nf-cta-h" as="h2" text="Let's build what's next." className="nf-h2 nf-cta-h" start={350} />
            <p className="nf-lead nf-cta-lead nf-fade" style={{ "--d": "650ms" } as CSSProperties}>
              Tell us what you&apos;re planning. We&apos;ll reply within one working day.
            </p>
            <div className="nf-cta-actions nf-fade" style={{ "--d": "800ms" } as CSSProperties}>
              <Btn href={`mailto:${EMAIL}?subject=Book%20a%20call`} className="nf-cta-btn" sound>
                Book a call
              </Btn>
              <Link href={`mailto:${EMAIL}`} className="nf-cta-mail">
                or email {EMAIL}
              </Link>
            </div>
          </Mesh>
        </div>
      </Reveal>
    </Section>
  );
}
