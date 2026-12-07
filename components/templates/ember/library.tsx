"use client";

import type { CSSProperties } from "react";
import Link from "@/components/site/link";
import { GroupIcon } from "@/components/site/group-icon";
import type { Group } from "@/lib/site";
import { Band, Intro } from "./parts";
import { Reveal } from "./reveal";

export type LibraryGroup = { id: Group; label: string; count: number; href: string };

/** One cell per group. There are no group pages yet, so each cell opens the group's first item, in a new tab. */
export function Library({ groups }: { groups: LibraryGroup[] }) {
  return (
    <section className="lp-sec" aria-labelledby="lp-library">
      <Intro id="lp-library" badge="Library" title="Every group, ready to install" lead="From buttons to whole sections, all in one place." />
      <Band>
        <Reveal as="ul" className="lp-grid lp-library">
          {groups.map((g, i) => (
            <li key={g.id} className="lp-cell lp-lib-cell">
              <i className="lp-x" aria-hidden="true" />
              <Link href={g.href} className="lp-lib-link" target="_blank" rel="noopener noreferrer">
                <span className="lp-lib-icon lp-rise" style={{ "--d": `${i * 60}ms` } as CSSProperties}>
                  <GroupIcon group={g.id} size={24} className="lp-lib-svg" />
                </span>
                <span className="lp-cell-foot lp-rise" style={{ "--d": `${i * 60 + 120}ms` } as CSSProperties}>
                  <span className="lp-h3 lp-lib-name">{g.label}</span>
                  <span className="lp-body lp-tabular">
                    {g.count} {g.count === 1 ? "item" : "items"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
