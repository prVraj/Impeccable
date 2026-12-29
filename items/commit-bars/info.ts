import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "commit-bars",
  name: "Commit Bars",
  group: "components",
  category: "Chart",
  // Short line for the docs home, search and family cards.
  blurb: "A year of commits as 3D bars that open when you click one.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A year of GitHub commits as 3D bars, and a click opens that day with its peak time. Use it on a portfolio or team page with real data.",
  tags: ["Chart", "GitHub", "3D", "3 types", "No extra packages", "Light + dark", "Mobile"],
  // The docs page's Type dropdown (next to Preview | Code). First one is the default.
  types: [
    { id: "3d", label: "3D" },
    { id: "2d", label: "2D" },
    { id: "bar", label: "Bar" },
  ],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-30 00:15",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "github contribution graph react", title: "GitHub Contribution Graph for React" },
};
