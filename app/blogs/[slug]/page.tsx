import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogShell } from "@/components/site/blog-shell";
import { BlogBack, BlogToc } from "@/components/site/blog-client";
import { BLOG_CSS, PostEnd, PostHeader } from "@/components/site/blog-parts";
import { BlogPostJsonLd } from "@/components/site/json-ld";
import { BLOGS, blogBySlug, blogMetadata } from "@/lib/blogs";
import { POSTS } from "@/blogs/posts";

/**
 * /blogs/<slug>: one post in its own reading layout (2026-12-03): no sidebar and no Search, so the reader
 * stays with the words. A plain top bar, "All blogs" on the line of the published date, then the title,
 * the byline and share row, and the words in a centred column. Figures and takeaway notes run a little wider.
 * The description is not shown on the page; it stays in the meta description for search engines.
 */
export const dynamicParams = false;
export const generateStaticParams = () => BLOGS.map((b) => ({ slug: b.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = blogBySlug((await params).slug);
  return post ? blogMetadata(post) : {};
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogBySlug(slug);
  const Body = POSTS[slug];
  if (!post || !Body) notFound();
  return (
    <>
      <style>{BLOG_CSS}</style>
      <BlogShell back={<BlogBack />} toc={<BlogToc />}>
        <div className="mx-auto max-w-[47.5rem]">
          <article>
            <PostHeader post={post} />
            <div className="blog-prose blog-body">
              <Body />
            </div>
          </article>
          <PostEnd post={post} />
        </div>
      </BlogShell>
      <BlogPostJsonLd post={post} />
    </>
  );
}
