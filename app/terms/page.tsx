// /terms: shows content/legal/terms.md as a page. Change the words there, not here.

import { LegalPage } from "@/components/site/legal-page";
import { legalMetadata } from "@/lib/legal";

export const metadata = legalMetadata("terms");

export default function TermsPage() {
  return <LegalPage slug="terms" />;
}
