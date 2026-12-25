"use client";

import { useEffect, useRef, useState } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { ScanUpload } from "./scan-upload";

const PICTURES = ["/scan-upload/cola.webp", "/scan-upload/desert-homes.webp", "/scan-upload/crescent.webp"];
const REST_MS = 1500;

/** One picture after another goes through the scanner. */
export default function ScanUploadChannel({ onLoop }: ChannelProps) {
  const [turn, setTurn] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Screen>
      {/* On the tube only the scan shows: no field around it and no buttons. */}
      <style>{`.isc-tv .isc-tools,.isc-tv .isc-field::before{display:none}`}</style>
      <div className="isc-tv grid h-full place-items-center [container-type:size]">
        <ScanUpload
          src={`${PICTURES[turn % PICTURES.length]}#${turn}`}
          alt="A picture being scanned"
          aspectRatio="3 / 2"
          duration={2000}
          pixel={2}
          onScan={() => onLoop?.("start")}
          onDone={() => {
            onLoop?.("end");
            timer.current = setTimeout(() => setTurn((t) => t + 1), REST_MS);
          }}
          style={{ maxWidth: "min(100cqw, 100cqh * 1.5)" }}
        />
      </div>
    </Screen>
  );
}
