// /privacy: shows content/legal/privacy.md as a page. Change the words there, not here.

import { LegalPage } from "@/components/site/legal-page";
import { legalMetadata } from "@/lib/legal";

export const metadata = legalMetadata("privacy");

export default function PrivacyPage() {
  return <LegalPage slug="privacy" />;
}
