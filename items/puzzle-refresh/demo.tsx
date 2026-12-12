"use client";

import { useRouter } from "next/navigation";
import { PageButton } from "@/components/site/page-button";
import { PuzzleRefresh, puzzleRefresh } from "./puzzle-refresh";

/**
 * The preview: one button that breaks this whole website into puzzle pieces.
 * It breaks top to bottom, the pieces drop one by one, rest, then fly back;
 * the page refreshes while it plays.
 * The reload keys (Cmd+R, Ctrl+R, F5) are live while this page is open.
 */
export function PuzzleRefreshDemo() {
  const router = useRouter();
  return (
    <>
      <PuzzleRefresh />
      <PageButton
        onClick={(e) =>
          void puzzleRefresh({ origin: e, refresh: () => router.refresh() })
        }
      >
        Puzzle this page
      </PageButton>
    </>
  );
}
