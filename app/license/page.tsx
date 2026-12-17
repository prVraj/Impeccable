// /license: shows content/legal/license.md as a page. Change the words there, not here.

import { LegalPage } from "@/components/site/legal-page";
import { legalMetadata } from "@/lib/legal";

export const metadata = legalMetadata("license");

export default function LicensePage() {
  return <LegalPage slug="license" />;
}
