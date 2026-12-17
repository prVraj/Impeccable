// /refunds: shows content/legal/refunds.md as a page. Change the words there, not here.

import { LegalPage } from "@/components/site/legal-page";
import { legalMetadata } from "@/lib/legal";

export const metadata = legalMetadata("refunds");

export default function RefundsPage() {
  return <LegalPage slug="refunds" />;
}
