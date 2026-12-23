import { cx } from "@/lib/utils";

/** The "Pro" badge next to a Pro item's or template's name. Styles: .pro-chip in app/globals.css. */
export function ProChip({ large, className }: { large?: boolean; className?: string }) {
  return (
    <span className={cx("pro-chip", large && "pro-chip-lg", className)}>
      {/* So a screen reader says "Star Flurry, Pro". */}
      <span className="sr-only">, </span>
      Pro
    </span>
  );
}
