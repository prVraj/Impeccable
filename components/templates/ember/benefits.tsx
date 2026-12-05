"use client";

import type { CSSProperties, PointerEvent } from "react";
import { BlendArt, InstallArt, ReactArt, SkillsArt } from "./iso-art";
import { Band, Cell, Intro } from "./parts";
import { Reveal } from "./reveal";

const BENEFITS = [
  { title: "Install prompt", text: "Adds the file, the styles and the demo in one go.", Art: InstallArt },
  { title: "Blend prompt", text: "Matches each piece to your colors, type and spacing.", Art: BlendArt },
  { title: "Skills", text: "Teach your agent your taste, then check before you ship.", Art: SkillsArt },
  { title: "Plain React", text: "Imports only React. No extra packages to fight.", Art: ReactArt },
];

/** Desktop only: the faint ember wash follows the pointer inside the cell. */
function follow(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Benefits() {
  return (
    <section className="lp-sec" aria-labelledby="lp-benefits">
      <Intro
        id="lp-benefits"
        badge="Benefits"
        title="Everything your agent needs to ship motion"
        lead="Pick a piece, copy one prompt, and your agent does the rest."
      />
      <Band>
        <Reveal as="ul" className="lp-grid lp-benefits">
          {BENEFITS.map(({ title, text, Art }, i) => (
            <Cell as="li" key={title} className="lp-benefit lp-wash" onPointerMove={follow} onPointerEnter={follow}>
              <div className="lp-benefit-art lp-rise" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <Art />
              </div>
              <div className="lp-cell-foot lp-rise" style={{ "--d": `${i * 80 + 120}ms` } as CSSProperties}>
                <h3 className="lp-h3">{title}</h3>
                <p className="lp-body">{text}</p>
              </div>
            </Cell>
          ))}
        </Reveal>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
