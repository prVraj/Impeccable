import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePage } from "@/components/site/template-page";
import { templateBySlug } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";

/** Sensei's own page on /templates. The template itself lives at ./preview (opens in a new tab). */
const t = templateBySlug("sensei");

/* Tab title and meta description live with the template in lib/templates.ts (seo), the one home for its search words. */
export const metadata: Metadata = t
  ? pageMetadata({ title: t.seo.title, description: t.seo.description, path: "/templates/sensei" })
  : {};

export default function SenseiTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
