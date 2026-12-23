// The four legal pages, in one list: the pages, search and the sitemap all read it. The words live in
// content/legal/<slug>.md and are shown exactly as written (components/site/legal-page.tsx).

import type { Metadata } from "next";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

/** `short` is the name in the legal pages' own menu; `blurb` shows in search; `description` is the line under the page's name on Google. */
export const LEGAL = [
  {
    slug: "license",
    short: "License",
    name: "Pro License",
    blurb: "What you may do with Pro components and templates.",
    description: `What you may do with ${SITE.name} Pro components and templates, in your own work and for clients.`,
  },
  {
    slug: "terms",
    short: "Terms",
    name: "Terms of Service",
    blurb: "The rules for using the site and buying Pro.",
    description: `The rules for using ${SITE.name} and buying Pro components or templates.`,
  },
  {
    slug: "privacy",
    short: "Privacy",
    name: "Privacy Policy",
    blurb: "What we know when you buy or use a key, and how to delete it.",
    description: `What ${SITE.name} knows about you when you buy Pro, why, who handles it and how to delete it.`,
  },
  {
    slug: "refunds",
    short: "Refunds",
    name: "Refund and Cancellation Policy",
    blurb: "How canceling works, and the one refund we give.",
    description: `How to cancel ${SITE.name} Pro, when a charge is refunded, and what to do when something doesn't work.`,
  },
] as const;

export type LegalSlug = (typeof LEGAL)[number]["slug"];

export function legalMetadata(slug: LegalSlug): Metadata {
  const page = LEGAL.find((l) => l.slug === slug)!;
  return pageMetadata({ title: `${page.name} | ${SITE.name}`, description: page.description, path: `/${slug}` });
}
