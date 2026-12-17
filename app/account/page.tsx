// /account: a signed-in person's profile, what they bought (with downloads and the way to billing) and
// deleting the account. A plain working page for now; the final look comes later. The page itself is
// one static file for everyone: the person's own data loads in the browser.

import type { Metadata } from "next";
import { AccountScreen } from "@/components/site/account/account-screen";
import { DocsLayout } from "@/components/site/docs-layout";
import { SiteFooter } from "@/components/site/site-footer";
import { PRO_TEMPLATES } from "@/lib/pro";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";
import { templateBySlug } from "@/lib/templates";

export const metadata: Metadata = {
  ...pageMetadata({ title: `Your account | ${SITE.name}`, description: "Your profile, membership, templates and billing.", path: "/account" }),
  robots: { index: false, follow: false },
};

const NAMES = Object.fromEntries(PRO_TEMPLATES.map((slug) => [slug, templateBySlug(slug)?.name ?? slug]));

export default function AccountPage() {
  return (
    <DocsLayout page="/account" wide sections={[]}>
      <h1 className="mt-4 text-heading-32 sm:text-heading-40">Your account</h1>
      <div className="mt-8" style={{ minHeight: 320 }}>
        <AccountScreen names={NAMES} />
      </div>
      <div className="mt-20">
        <SiteFooter />
      </div>
    </DocsLayout>
  );
}
