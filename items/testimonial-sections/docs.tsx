import Link from "@/components/site/link";
import { DocsLayout } from "@/components/site/docs-layout";
import { PageTitle } from "@/components/site/doc-parts";
import { THUMBS } from "@/generated/items/thumbs";
import { Arrow } from "@/components/site/icons";
import { familyMembers } from "@/lib/site";
import type { ItemInfo } from "@/lib/site";

function Thumb(slug: string) {
  const Show = THUMBS[slug];
  return Show ? <Show /> : null;
}

export default async function Docs({ info }: { info: ItemInfo }) {
  const pages = familyMembers("testimonial-sections");
  return (
    <DocsLayout slug="testimonial-sections" sections={[{ id: "all", title: "All testimonial sections" }]}>
      <PageTitle name={info.name} description={info.description} tags={[`${pages.length} ${pages.length === 1 ? "section" : "sections"}`, "Light + dark", "Mobile"]} />

      <section id="all" className="mt-10 scroll-mt-20">
        <h2 className="sr-only">All testimonial sections</h2>
        <ul className="grid gap-5 sm:grid-cols-2">
          {pages.map((p) => (
            <li key={p.slug}>
              {/* The thumbnail is a real page (with its own links and form), so it sits beside the link,
                  not inside it; the link's ::after covers the whole card. */}
              <div className="card press group relative overflow-hidden rounded-2xl">
                {/* A live thumbnail: the Thumb exported by each member's demo.tsx. */}
                <div className="border-b border-[var(--line)]">{Thumb(p.slug)}</div>
                <div className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <span className="min-w-0">
                    <Link href={`/docs/${p.slug}`} className="block text-label-14 font-medium after:absolute after:inset-0 after:rounded-2xl">
                      {p.name}
                    </Link>
                    <span className="mt-0.5 block text-copy-13 text-[var(--muted)]">{p.blurb}</span>
                  </span>
                  <Arrow className="mt-0.5 size-4 shrink-0 text-[var(--faint)] transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-copy-14 text-[var(--muted)]">More testimonial sections are on the way. Each new one shows up here.</p>
      </section>
    </DocsLayout>
  );
}
