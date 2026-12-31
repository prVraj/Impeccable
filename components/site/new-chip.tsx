import { itemChip } from "@/lib/site";
import { cx } from "@/lib/utils";
import { isProItem } from "@/lib/pro";
import { ProChip } from "./pro/pro-chip";

/**
 * The small chip next to an item's name (sidebar, phone menu, /components, search):
 * "New" for the newest items, "Updated" (plain light purple text, no pill) for the ones changed most recently, nothing otherwise.
 * lib/site.ts decides (itemChip) from each item's `added` and `updated` dates in info.ts,
 * so nothing is set by hand here. A Pro item shows "Pro" instead, always: one chip a name. Styles: .new-chip and .updated-chip in app/globals.css.
 * In a menu group that is all Pro (GROUPS in lib/site.ts) the heading says Pro once, so `groupPro` leaves it off the item.
 */
export function NewChip({ slug, groupPro, className }: { slug: string; groupPro?: boolean; className?: string }) {
  if (isProItem(slug) && !groupPro) return <ProChip className={className} />;
  const chip = itemChip(slug);
  if (!chip) return null;
  return (
    <span className={cx(chip === "new" ? "new-chip" : "new-chip updated-chip", className)}>
      {/* So a screen reader says "Peek List, New" instead of "Peek ListNew". */}
      <span className="sr-only">, </span>
      {chip === "new" ? "New" : "Updated"}
    </span>
  );
}
