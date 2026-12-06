import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePage } from "@/components/site/template-page";
import { templateBySlug } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/** Northfold's own page on /templates. The template itself lives at ./preview (opens in a new tab). */
const t = templateBySlug("northfold");

export const metadata: Metadata = {
  ...pageMetadata({
    title: `Northfold: Free Agency Landing Page Template | ${SITE.name}`,
    description: "A free, light landing page template for a software agency, built with animated React pieces: a live project chat, stacking feature cards and a calm serif voice.",
    path: "/templates/northfold",
  }),
};

export default function NorthfoldTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
