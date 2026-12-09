"use client";

import type { CSSProperties } from "react";
import { Band, Intro } from "./parts";
import { Reveal } from "./reveal";

/*
 * PLACEHOLDER QUOTES. The quotes, names and roles are stand-ins until real ones arrive; the Ember template
 * stays unlisted until then. The portraits are the real-people photos the Chain Testimonials item
 * already uses (free stock portraits), so every face is a real human.
 */
const QUOTES = [
  { quote: "I pasted one Install prompt and the button was in my app, demo and all. My agent didn't guess once.", name: "Rohan Mehta", role: "Front-end lead", img: "/chain-testimonials/rohan.webp" },
  { quote: "The Blend prompt matched our colors and spacing on the first try. It looks like we built it ourselves.", name: "Amara Okafor", role: "Product designer", img: "/chain-testimonials/amara.webp" },
  { quote: "Everything comes in slow and leaves fast. Our app finally feels calm instead of busy.", name: "Priya Raman", role: "Head of brand", img: "/chain-testimonials/priya.webp" },
  { quote: "Only React inside each piece, so nothing to fight in our build. That alone sold me.", name: "Daniel Mensah", role: "Indie maker", img: "/chain-testimonials/daniel.webp" },
];

/**
 * Quote cells. Each one: a framed portrait (the Dot Board corner squares again), name and role, a
 * small index, then the quote. Portraits rest in a warm ember tone so they sit in the page; on
 * desktop hover the real colors come in slowly and go back fast. Phones keep the still tone.
 */
export function Testimonials() {
  return (
    <section className="lp-sec lp-sec-joined" aria-labelledby="lp-quotes">
      <Intro id="lp-quotes" badge="Testimonials" title="What humans are saying" />
      <Band>
        <Reveal as="ul" className="lp-grid lp-quotes">
          {QUOTES.map((q, i) => (
            <li key={q.name} className="lp-cell lp-quote">
              <i className="lp-x" aria-hidden="true" />
              <figure className="lp-rise" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <figcaption className="lp-quote-who">
                  <span className="lp-quote-face" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={q.img} alt="" width={56} height={56} loading="lazy" decoding="async" />
                  </span>
                  <span className="lp-quote-id">
                    <span className="lp-quote-name">{q.name}</span>
                    <span className="lp-small">{q.role}</span>
                  </span>
                  <span className="lp-mono lp-quote-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </figcaption>
                <blockquote className="lp-lead lp-quote-text">
                  <span className="lp-quote-open" aria-hidden="true">
                    “
                  </span>
                  {q.quote}
                  <span aria-hidden="true">”</span>
                </blockquote>
              </figure>
            </li>
          ))}
        </Reveal>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
