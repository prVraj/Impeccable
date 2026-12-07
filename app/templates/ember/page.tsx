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
    title: `Ember: Free AI Landing Page Template in React | ${SITE.name}`,
    description: "Free dark landing page template for AI products, made with Next.js and React. A glowing globe, a live agent terminal and calm motion. MIT, no sign up.",
    path: "/templates/ember",
  }),
};

export default function EmberTemplatePage() {
  if (!t) notFound();
  return <TemplatePage t={t} />;
}
