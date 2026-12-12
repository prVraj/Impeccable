import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePage } from "@/components/site/template-page";
import { templateBySlug } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/** Sensei's own page on /templates. The template itself lives at ./preview (opens in a new tab). */
const t = templateBySlug("sensei");

export const metadata: Metadata = {
  ...pageMetadata({
    title: `Sensei: Free React Portfolio Template | ${SITE.name}`,
    description: "Free portfolio template made with Next.js and React. Visitors can tune its font, color, corners, mood and background, and you fill in one file. MIT.",
    path: "/templates/sensei",
  }),
};

export default function SenseiTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
