import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePage } from "@/components/site/template-page";
import { templateBySlug } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";

/** Ember's own page on /templates. The template itself lives at ./preview (opens in a new tab). */
const t = templateBySlug("ember");

export const metadata: Metadata = {
  ...pageMetadata({
    title: `Ember: Free Dark Landing Page Template for AI Products | ${SITE.name}`,
    description: "A free, dark landing page template for an AI product, built with animated React pieces: a living globe, letter reveals and a live agent terminal.",
    path: "/templates/ember",
  }),
};

export default function EmberTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
