/**
 * The blogs at /blogs. Each post lives in its own folder, blogs/<slug>/: info.ts (everything
 * the index, search engines and link previews read) and post.tsx (the words). To add a post,
 * make its folder and add one line to BLOGS below; the newest `published` date shows first.
 */
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";
import { info as microInteractions } from "@/blogs/micro-interactions/info";

export type BlogInfo = {
  slug: string;
  /** The visible title (the H1 and the card title). */
  title: string;
  /** The browser-tab and search title, with the searched words. Under about 65 characters with " | Impeccable UI". */
  seoTitle: string;
  /** Two lines at most: the meta description and the lead under the title. */
  description: string;
  /** One or two lines for the card on /blogs. */
  excerpt: string;
  /** One word that says what it's about, shown above the title. */
  topic: string;
  /** "YYYY-MM-DD". Newest shows first on /blogs. */
  published: string;
  /** "YYYY-MM-DD", only after a real change readers would notice. */
  updated?: string;
  /** Minutes to read, at about 220 words a minute. */
  minutes: number;
  /** The card picture, a still in each theme (public/blogs/<slug>/...webp). */
  cover: { light: string; dark: string; alt: string };
};

export const BLOGS: BlogInfo[] = [microInteractions].sort((a, b) => b.published.localeCompare(a.published));

export const blogBySlug = (slug: string) => BLOGS.find((b) => b.slug === slug);

/** "2026-12-01" as "December 1, 2026". */
export function blogDate(d: string) {
  return new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** A post's title, description, canonical link and the one share picture (rule: every page shares the same picture). */
export function blogMetadata(b: BlogInfo): Metadata {
  const base = pageMetadata({ title: b.seoTitle, description: b.description, path: `/blogs/${b.slug}` });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: b.published,
      modifiedTime: b.updated ?? b.published,
      authors: [SITE.author.url],
    },
  };
}
