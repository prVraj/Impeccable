"use client";

import { useEffect, useRef, useState } from "react";
import { DotBoardButton } from "./dot-board-button";

/** The preview: one button on the dotted card. Click it and the label is rewritten for a moment, then comes back. */
export function DotBoardButtonDemo() {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div className="card dots grid min-h-80 place-items-center rounded-2xl px-5 py-16 @min-[40rem]:min-h-96">
      <DotBoardButton
        onClick={() => {
          setDone(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 2600);
        }}
      >
        {done ? "Welcome in" : "Get Impeccable"}
      </DotBoardButton>
    </div>
  );
}
