import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import { pageMetadata } from "@/lib/site";
import { Nav } from "@/components/templates/northfold/nav";
import { Hero } from "@/components/templates/northfold/hero";
import { Showcase } from "@/components/templates/northfold/showcase";
import { Logos } from "@/components/templates/northfold/logos";
import { About } from "@/components/templates/northfold/about";
import { Services } from "@/components/templates/northfold/services";
import { Process } from "@/components/templates/northfold/process";
import { Why } from "@/components/templates/northfold/why";
import { Capabilities } from "@/components/templates/northfold/capabilities";
import { Results } from "@/components/templates/northfold/results";
import { Industries } from "@/components/templates/northfold/industries";
import { Work } from "@/components/templates/northfold/work";
import { Testimonials } from "@/components/templates/northfold/testimonials";
import { Pricing } from "@/components/templates/northfold/pricing";
import { Faq } from "@/components/templates/northfold/faq";
import { Cta } from "@/components/templates/northfold/cta";
import { Footer } from "@/components/templates/northfold/footer";
import { SmoothScroll } from "@/components/templates/northfold/smooth-scroll";
import "@/components/templates/northfold/northfold.css";

/*
 * Northfold (2026-12-05): a free landing page template for a made-up software agency, built from
 * Impeccable pieces. Light only, one moss accent, a serif voice. Its brand is Northfold everywhere
 * on the page; every client is made up. The live preview at /templates/northfold/preview, opened in
 * a new tab from its page /templates/northfold. Kept out of search (noindex): the template page is
 * the one people should find.
 */

/* The serif, loaded only on this page: variable, with the optical size axis. */
const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], style: ["normal"], variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Northfold: We build SaaS that big teams trust",
    description: "Northfold is a product studio for large companies. We design, build and scale software people enjoy using, from the first sketch to millions of users.",
    path: "/templates/northfold/preview",
  }),
  robots: { index: false, follow: true },
};

export default function NorthfoldTemplate() {
  return (
    <div className={`nf ${newsreader.variable}`}>
      <SmoothScroll />
      <Nav />
      <main className="nf-main">
        <Hero />
        <Showcase />
        <Logos />
        <About />
        <Services />
        <Process />
        <Why />
        <Capabilities />
        <Results />
        <Industries />
        <Work />
        <Testimonials />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
