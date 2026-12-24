"use client";

import { useEffect, useRef, useState } from "react";
import { Screen, type ChannelProps } from "@/components/site/tv-screen";
import { ProgressShowcase, type ProgressGroup } from "./progress-showcase";

const WIDE = 344;
const TALL = 312; // the card's height with the first group open, plus a little air

/** What happens on its own, and when (ms after it starts). The groups move on and the card folds by themselves. */
const PLAY = { open: 1600, prompt: 3400, dark: 4700, unlock: 5800, publish: 8600, again: 13700 };

const groupsFrom = (done: string[]): ProgressGroup[] => {
  const at = (id: string) => (done.includes(id) ? "done" : "todo");
  return [
    {
      id: "blend",
      title: "Make it yours",
      steps: [
        { id: "brand", label: "Match your brand color", status: "done" },
        { id: "prompt", label: "Run the Blend prompt", status: at("prompt"), action: true },
        { id: "dark", label: "Check dark mode", status: at("dark"), action: true },
      ],
    },
    {
      id: "ship",
      title: "Go live",
      locked: done.includes("unlock") ? undefined : "Unlocks once it feels like yours",
      steps: [{ id: "publish", label: "Ship it to humans", status: at("publish"), action: "Publish" }],
    },
  ];
};

/** The card being worked through on the tube: it opens, each step gets done, the last group unlocks, it folds. */
export default function ProgressShowcaseChannel({ onLoop }: ChannelProps) {
  const [round, setRound] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1.2, el.clientHeight / TALL, (el.clientWidth * 0.92) / WIDE));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <Screen>
      <div ref={box} className="relative h-full overflow-hidden">
        <div className="absolute top-1/2 left-1/2 text-left" style={{ width: WIDE, transform: `translate(-50%, -50%) scale(${scale})` }}>
          <Play key={round} onLoop={onLoop} onEnd={() => setRound((r) => r + 1)} />
        </div>
      </div>
    </Screen>
  );
}

function Play({ onLoop, onEnd }: Pick<ChannelProps, "onLoop"> & { onEnd: () => void }) {
  const [done, setDone] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const live = useRef({ onLoop, onEnd });
  useEffect(() => {
    live.current = { onLoop, onEnd };
  }, [onLoop, onEnd]);
  useEffect(() => {
    const at = (ms: number, run: () => void) => window.setTimeout(run, ms);
    const finish = (id: string) => setDone((d) => [...d, id]);
    const timers = [
      at(PLAY.open, () => setExpanded(true)),
      // Tells the iMac when the story starts and has settled, so it never cuts away half way.
      at(PLAY.prompt, () => {
        live.current.onLoop?.("start");
        finish("prompt");
      }),
      at(PLAY.dark, () => finish("dark")),
      at(PLAY.unlock, () => finish("unlock")),
      at(PLAY.publish, () => finish("publish")),
      at(PLAY.publish + 2300, () => live.current.onLoop?.("end")),
      at(PLAY.again, () => live.current.onEnd()),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  return <ProgressShowcase groups={groupsFrom(done)} expanded={expanded} onExpandedChange={setExpanded} />;
}
