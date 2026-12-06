"use client";

import type { CSSProperties } from "react";
import { Mesh, PALETTE } from "./mesh";
import { Reveal } from "./reveal";
import { ProjectRoom } from "./faux/project-room";

/** Right under the hero: a big mesh panel with the project room chat in the middle. Rises in at 1000ms. */
export function Showcase() {
  return (
    <div className="nf-frame nf-showcase-wrap">
      <Reveal now className="nf-showcase nf-panel-rise" style={{ "--d": "1000ms" } as CSSProperties}>
        <Mesh palette={[PALETTE.sky, PALETTE.mist, PALETTE.lilac, PALETTE.cream]} drift={0.55} hatch grain={0.06} className="nf-showcase-mesh">
          <p className="nf-sr">
            A short demo: a client asks the Northfold team if a billing dashboard can launch before a board meeting. The team checks the plan,
            the build and QA, then replies that it can ship two days early.
          </p>
          <div className="nf-showcase-win" aria-hidden="true">
            <ProjectRoom />
          </div>
        </Mesh>
      </Reveal>
    </div>
  );
}
