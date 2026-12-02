import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { BackLink, BLOG_CSS, BlogCard } from "@/components/site/blog-parts";
import { BlogListJsonLd } from "@/components/site/json-ld";
import { BLOGS } from "@/lib/blogs";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/**
 * /blogs: every post, newest first (by `published` in each blogs/<slug>/info.ts).
 * The newest is the big card at the top (like Notion's blog); the rest sit two a row under it.
 */
const TITLE = "Blogs";
const LEDE = "Notes from building Impeccable UI: motion, craft, and the small details people feel.";

export const metadata: Metadata = pageMetadata({
  title: `Blogs: Notes on UI Motion and Craft | ${SITE.name}`,
  description: `Writing by ${SITE.author.name} on micro-interactions, animation and the craft behind ${SITE.name}, with live examples you can try.`,
  path: "/blogs",
});

export default function BlogsPage() {
  const [first, ...rest] = BLOGS;
  return (
    <div className="flex min-h-dvh flex-col">
      <style>{BLOG_CSS}</style>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-12 pb-24 sm:px-6 sm:pt-20">
        <BackLink href="/">Back</BackLink>
        <h1 className="mt-8 text-heading-32 text-balance sm:text-heading-48">{TITLE}</h1>
        <p className="mt-4 max-w-xl text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{LEDE}</p>

        <div className="mt-12 border-t border-[var(--line)] pt-12 sm:mt-16">
          {first && <BlogCard post={first} featured />}
          {rest.length > 0 && (
            <ul className="mt-16 grid gap-x-8 gap-y-14 border-t border-[var(--line)] pt-14 md:grid-cols-2">
              {rest.map((p) => (
                <li key={p.slug}>
                  <BlogCard post={p} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <BlogListJsonLd posts={BLOGS} description={LEDE} />
    </div>
  );
}
