// /signin: the two ways in, Google and GitHub. One static file for everyone; where to go back to and
// any error come from the address, read in the browser (components/site/account/sign-in.tsx).

import type { Metadata } from "next";
import { SignIn } from "@/components/site/account/sign-in";
import { DocsLayout } from "@/components/site/docs-layout";
import Link from "@/components/site/link";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ title: `Sign in | ${SITE.name}`, description: "Sign in with Google or GitHub.", path: "/signin" }),
  robots: { index: false, follow: false },
};

const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";

export default function SignInPage() {
  return (
    <DocsLayout page="/signin" wide sections={[]}>
      <div className="mt-4" style={{ maxWidth: 420 }}>
        <h1 className="text-heading-32 sm:text-heading-40">Sign in</h1>
        <p className="mt-4 text-copy-16 text-pretty text-[var(--muted)]">
          Only for Pro and templates. The free library never needs an account.
        </p>
        <SignIn />
        <p className="mt-6 text-copy-14 text-pretty text-[var(--muted)]">
          By signing in you agree to the{" "}
          <Link href="/terms" className={LINK}>
            Terms
          </Link>{" "}
          and the{" "}
          <Link href="/privacy" className={LINK}>
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </DocsLayout>
  );
}
