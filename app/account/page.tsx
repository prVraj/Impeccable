// /account: what a signed-in person bought, with downloads and the way to billing. A plain working
// page for now (Part D adds the profile and deleting the account; the final look comes later). The
// page itself is one static file for everyone: the person's own data loads in the browser.

import type { Metadata } from "next";
import { Purchases } from "@/components/site/account/purchases";
import { DocsLayout } from "@/components/site/docs-layout";
import { PRO_TEMPLATES } from "@/lib/pro";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";
import { templateBySlug } from "@/lib/templates";

export const metadata: Metadata = {
  ...pageMetadata({ title: `Your account | ${SITE.name}`, description: "Your membership, templates and billing.", path: "/account" }),
  robots: { index: false, follow: false },
};

const NAMES = Object.fromEntries(PRO_TEMPLATES.map((slug) => [slug, templateBySlug(slug)?.name ?? slug]));

export default function AccountPage() {
  return (
    <DocsLayout page="/account" wide sections={[]}>
      <h1 className="mt-4 text-heading-32 sm:text-heading-40">Your account</h1>
      <div className="mt-8" style={{ minHeight: 320 }}>
        <Purchases names={NAMES} />
      </div>
    </DocsLayout>
  );
}
