import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePage } from "@/components/site/template-page";
import { templateBySlug } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";

/** Ember's own page on /templates. The template itself lives at ./preview (opens in a new tab). */
const t = templateBySlug("ember");

/* Tab title and meta description live with the template in lib/templates.ts (seo), the one home for its search words. */
export const metadata: Metadata = t
  ? pageMetadata({ title: t.seo.title, description: t.seo.description, path: "/templates/ember" })
  : {};

export default function EmberTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
