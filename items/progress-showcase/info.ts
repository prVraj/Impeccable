import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "progress-showcase",
  name: "Progress showcase",
  group: "components",
  category: "Feedback",
  // Short line for the docs home, search and family cards.
  blurb: "A floating checklist that opens the next group as steps finish.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A checklist that shows your progress and opens the next group as steps finish. Use it in a dashboard corner with 6 to 12 steps.",
  tags: ["Feedback", "Onboarding", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-24 10:15",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "react onboarding checklist", title: "Onboarding Checklist for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "bar", label: "Bar" },
    { id: "segments", label: "Segments" },
    { id: "ring", label: "Ring" },
  ],
};
