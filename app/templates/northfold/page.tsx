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
    description: "Free light landing page template for a software agency, made with Next.js and React. A woven hero arc, unfolding services and steps that play. MIT, no sign up.",
    path: "/templates/northfold",
  }),
};

export default function NorthfoldTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
