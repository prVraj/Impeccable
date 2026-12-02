import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/header";
import { BLOG_CSS, PostEnd, PostHeader } from "@/components/site/blog-parts";
import { BlogPostJsonLd } from "@/components/site/json-ld";
import { BLOGS, blogBySlug, blogMetadata } from "@/lib/blogs";
import { POSTS } from "@/blogs/posts";

/**
 * /blogs/<slug>: one post. A centred reading column (after the Vercel and Notion blogs the user picked):
 * back link, topic · date · read time, the title, a lead, the byline and share row, then the words.
 * Figures and takeaway notes run a little wider than the text on big screens.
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
    <div className="flex min-h-dvh flex-col">
      <style>{BLOG_CSS}</style>
      <Header />
      <main className="flex-1 px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
        <article>
          <PostHeader post={post} />
          <div className="blog-prose mx-auto mt-12 max-w-[47.5rem] text-copy-18">
            <Body />
          </div>
        </article>
        <PostEnd post={post} />
      </main>
      <BlogPostJsonLd post={post} />
    </div>
  );
}
