import type { MetadataRoute } from "next";
import { COMPONENTS, FAMILIES, type ItemInfo } from "@/lib/site";
import { absolute, isoDay } from "@/lib/seo";
import { BLOGS } from "@/lib/blogs";
import { TEMPLATES } from "@/lib/templates";
import { LEGAL } from "@/lib/legal";

// Built once at build time, like every page (the site is exported as plain files).
export const dynamic = "force-static";

/** The day a page last changed: its `updated` date, else the day it was added. A family page also changes with its members. */
const changed = (i: ItemInfo): string =>
  [i, ...COMPONENTS.filter((c) => c.family === i.slug)].map((x) => isoDay(x.updated ?? x.added)).sort().at(-1)!;

/**
 * Every public page, built from the item list and the blogs (lib/blogs.ts), so a new item is listed the moment it's in items/list.ts.
 * lastModified comes from each info.ts (Google uses it only while it stays accurate, so it is never "today").
 * The home, /docs and /components pages list items, so they change when the newest item does.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const items = [...FAMILIES, ...COMPONENTS];
  const newest = items.map(changed).sort().at(-1);
  return [
    ...["/", "/docs", "/components"].map((path) => ({ url: absolute(path), lastModified: newest })),
    ...items.map((i) => ({ url: absolute(`/docs/${i.slug}`), lastModified: changed(i) })),
    // The blogs: /blogs changes when the newest post does.
    ...(BLOGS.length ? [{ url: absolute("/blogs"), lastModified: BLOGS.map((b) => b.updated ?? b.published).sort().at(-1) }] : []),
    ...BLOGS.map((b) => ({ url: absolute(`/blogs/${b.slug}`), lastModified: b.updated ?? b.published })),
    // The templates and each template's own page (never their live previews, which are made-up brands).
    ...(TEMPLATES.length ? [{ url: absolute("/templates"), lastModified: TEMPLATES.map((t) => t.added).sort().at(-1) }] : []),
    ...TEMPLATES.map((t) => ({ url: absolute(`/templates/${t.slug}`), lastModified: t.added })),
    // Pricing and the legal pages. /orders stays out: it is only for people who bought something.
    ...["pricing", ...LEGAL.map((l) => l.slug)].map((p) => ({ url: absolute(`/${p}`) })),
  ];
}
