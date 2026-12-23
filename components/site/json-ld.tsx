import { existsSync } from "node:fs";
import { join } from "node:path";
import { FAMILIES, GITHUB, type ItemInfo } from "@/lib/site";
import type { BlogInfo } from "@/lib/blogs";
import type { TemplateInfo } from "@/lib/templates";
import { SITE, absolute, isoDay } from "@/lib/seo";

/**
 * Structured data: a hidden block that tells Google and AI tools what a page is and who made it.
 * Built only from SITE and each item's info.ts, so it always matches what the page shows.
 */
function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no text inside can close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const WEBSITE_ID = `${SITE.url}/#website`;
const AUTHOR_ID = `${SITE.url}/#author`;

/** Home page only: the site's name (Google reads it from the home page) and the person behind it. */
export function SiteJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": WEBSITE_ID,
            name: SITE.name,
            // Google's site-name guide: the bare domain last, as the fallback name.
            alternateName: [...SITE.alternateNames, new URL(SITE.url).host],
            url: `${SITE.url}/`,
            description: SITE.description,
            inLanguage: "en",
            publisher: { "@id": AUTHOR_ID },
          },
          {
            "@type": "Person",
            "@id": AUTHOR_ID,
            name: SITE.author.name,
            alternateName: SITE.author.alternateName,
            jobTitle: SITE.author.jobTitle,
            homeLocation: { "@type": "Place", name: SITE.author.homeLocation },
            url: SITE.author.url,
            sameAs: SITE.author.sameAs,
          },
        ],
      }}
    />
  );
}

/** True when the item has a still picture (public/previews/<slug>-light.webp), checked when the page is built. */
const hasStill = (slug: string) => existsSync(join(process.cwd(), "public/previews", `${slug}-light.webp`));

/** Item docs pages: what the item is, where its code lives, and the breadcrumb trail. */
export function ItemJsonLd({ info }: { info: ItemInfo }) {
  const url = absolute(`/docs/${info.slug}`);
  const family = info.family ? FAMILIES.find((f) => f.slug === info.family) : undefined;
  const skill = info.group === "skills";
  const crumbs = [
    { name: "Docs", item: absolute("/docs") },
    ...(family ? [{ name: family.name, item: absolute(`/docs/${family.slug}`) }] : []),
    { name: info.name },
  ];
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": info.kind === "family" ? "CollectionPage" : "SoftwareSourceCode",
            name: info.name,
            // The searched words from the tab title, so "Burning Screen" is also known as "Fire Page Transition for React".
            ...(info.seo ? { alternateName: info.seo.title } : {}),
            description: info.description,
            url,
            datePublished: isoDay(info.added),
            ...(info.updated ? { dateModified: isoDay(info.updated) } : {}),
            ...(hasStill(info.slug) ? { image: absolute(`/previews/${info.slug}-light.webp`) } : {}),
            ...(info.kind === "family"
              ? {}
              : {
                  // A Pro item has no public code and no MIT license.
                  ...(info.pro ? { isAccessibleForFree: false } : { codeRepository: GITHUB, license: "https://opensource.org/licenses/MIT" }),
                  programmingLanguage: skill ? "Markdown" : ["TypeScript", "JavaScript"],
                  ...(skill ? {} : { runtimePlatform: "React" }),
                  keywords: [info.seo?.keyword, ...info.tags].filter(Boolean).join(", "),
                  author: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name, url: SITE.author.url },
                }),
            isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE.name, url: `${SITE.url}/` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })),
          },
        ],
      }}
    />
  );
}

/** The /components page: a collection page with every item in the order it shows (newest first). */
export function ListJsonLd({ items, path, name, description }: { items: ItemInfo[]; path: string; name: string; description: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name,
        description,
        url: absolute(path),
        isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE.name, url: `${SITE.url}/` },
        mainEntity: {
          "@type": "ItemList",
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: items.length,
          itemListElement: items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, url: absolute(`/docs/${i.slug}`) })),
        },
      }}
    />
  );
}

/** A post on /blogs/<slug>: what it is, who wrote it, when, and the trail back to /blogs. */
export function BlogPostJsonLd({ post }: { post: BlogInfo }) {
  const url = absolute(`/blogs/${post.slug}`);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            headline: post.title,
            alternativeHeadline: post.seoTitle.replace(/ \| .*$/, ""),
            description: post.description,
            url,
            mainEntityOfPage: url,
            datePublished: post.published,
            dateModified: post.updated ?? post.published,
            image: absolute(post.cover.light),
            timeRequired: `PT${post.minutes}M`,
            inLanguage: "en",
            author: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name, alternateName: SITE.author.alternateName, url: SITE.author.url, sameAs: SITE.author.sameAs },
            publisher: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name },
            isPartOf: { "@type": "Blog", "@id": `${SITE.url}/blogs#blog`, name: `${SITE.name} Blogs`, url: absolute("/blogs") },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Blogs", item: absolute("/blogs") },
              { "@type": "ListItem", position: 2, name: post.title },
            ],
          },
        ],
      }}
    />
  );
}

/** The /blogs page: the blog itself and its posts, newest first. */
export function BlogListJsonLd({ posts, description }: { posts: BlogInfo[]; description: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": `${SITE.url}/blogs#blog`,
        name: `${SITE.name} Blogs`,
        description,
        url: absolute("/blogs"),
        author: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name, url: SITE.author.url },
        isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE.name, url: `${SITE.url}/` },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          url: absolute(`/blogs/${p.slug}`),
          datePublished: p.published,
          author: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name },
        })),
      }}
    />
  );
}

/** A template's own page (/templates/<slug>): the source code it is (free, or Pro), its cover, and the trail back to /templates. */
export function TemplateJsonLd({ t }: { t: TemplateInfo }) {
  const url = absolute(`/templates/${t.slug}`);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareSourceCode",
            name: `${t.name} template`,
            alternateName: `${t.name}: ${t.tagline}`,
            description: t.description,
            url,
            image: absolute(t.shots[0].src),
            datePublished: t.added,
            // A Pro template has no public code and no MIT license (its Pro license page comes later).
            ...(t.pro
              ? { isAccessibleForFree: false }
              : { codeRepository: `${GITHUB}/tree/main/components/templates/${t.slug}`, license: "https://opensource.org/licenses/MIT", isAccessibleForFree: true }),
            programmingLanguage: ["TypeScript", "CSS"],
            runtimePlatform: "React",
            // The niche phrase first, then its backups (lib/templates.ts, seo), then the stack.
            keywords: [t.seo.keyword, ...t.seo.keywords, ...t.stack].join(", "),
            about: t.seo.keyword,
            audience: { "@type": "Audience", audienceType: t.seo.audience },
            author: { "@type": "Person", "@id": AUTHOR_ID, name: SITE.author.name, url: SITE.author.url },
            isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE.name, url: `${SITE.url}/` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Templates", item: absolute("/templates") },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
        ],
      }}
    />
  );
}

/** The /templates page: every template, in the order it shows. */
export function TemplateListJsonLd({ templates, description }: { templates: TemplateInfo[]; description: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `${SITE.name} templates`,
        description,
        url: absolute("/templates"),
        isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE.name, url: `${SITE.url}/` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: templates.length,
          // Each template by its name and its niche, so the list says who each one is for.
          itemListElement: templates.map((t, n) => ({
            "@type": "ListItem",
            position: n + 1,
            name: `${t.name}: ${t.seo.keyword}`,
            description: t.description,
            url: absolute(`/templates/${t.slug}`),
          })),
        },
      }}
    />
  );
}
