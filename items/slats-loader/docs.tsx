import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { SlatsLoaderDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/slats-loader.json";

const USAGE = `"use client";
import { SlatsLoader } from "@/components/ui/slats-loader";

export function BuildProgress({ percent }: { percent: number }) {
  return (
    <SlatsLoader
      value={percent}                     // 0 to 100; leave it out to loop on its own
      label="Building your site"
      color="var(--primary)"              // optional: it has its own orange
      doneColor="var(--success)"          // optional: green at 100
      height={44}                         // optional: 20 to 96
      onComplete={() => toast("Done")}    // optional: runs when it reaches 100
      className="max-w-md"
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["value", "—", "Progress from 0 to 100. The fill glides to it, never faster than half the bar a second; a lower value jumps straight there. Leave it out and the bar loops on its own: it fills in calm pushes, turns green, rests and starts over."],
  ["label", '"Loading"', 'What is loading, above the bar at the left. Cut with … when there is no room. Pass "" to hide it.'],
  ["showValue", "true", "Shows the percentage above the bar, at the right."],
  ["color", "orange", "The color of the lit slats; the deep start and the pale front are mixed from it. Any CSS color, including var(--…)."],
  ["doneColor", "green", "The color the slats turn at 100. Any CSS color, including var(--…)."],
  ["height", "44", "How tall the bar is in px, 20 to 96. The slats grow with it."],
  ["duration", "8000", "Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000."],
  ["onComplete", "—", "Runs each time the bar reaches 100."],
  ["className / style, aria-*, …", "—", "On the whole loader. It fills the width it is given, so set a max width here."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/slats-loader/slats-loader.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const usageHtml = await highlight(USAGE, "tsx");

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = <>It loops on its own here. Watch the front slat while the bar waits, and the wave that turns it green at 100.</>;

  return (
    <DocsLayout slug="slats-loader" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/slats-loader.tsx"
        preview={<SlatsLoaderDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "slats-loader.tsx", src: "/code/slats-loader.tsx.json" },
          { id: "js", label: "slats-loader.jsx", src: "/code/slats-loader.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact loader and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where and what it
          tracks, the words, and the colors with the size), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("slats-loader", "install", installPrompt),
            promptTab("slats-loader", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Pass your real progress as <Code>value</Code>. Without it the bar loops, which suits waits you can&apos;t measure.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "build-progress.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>Each slat is a share of the work, so you can see progress even between two of them.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The slat being worked on glows dimly and gets brighter as its share fills, then flashes softly when it is done.
          The colors always stretch to where the fill is now, so the front is the palest slat at 30% and at 90%. When the
          fill stops, the front slat breathes and a soft glint runs through the lit ones every 3 seconds, so a wait never
          looks frozen. At 100 a wave of light crosses the bar in 1.3 seconds and turns each slat green as it passes. When
          looping, the green bar rests 3 seconds, the light leaves quickly and the next fill starts. It stops drawing when
          it is scrolled out of view or the tab is hidden. With reduced motion the bar still fills and turns green, but
          nothing breathes, glints or sweeps.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
