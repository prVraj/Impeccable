import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { DiamondLoaderDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/diamond-loader.json";

const USAGE = `"use client";
import { DiamondLoader } from "@/components/ui/diamond-loader";

export function SetupProgress({ percent }: { percent: number }) {
  return (
    <DiamondLoader
      value={percent}                     // 0 to 100; leave it out to loop on its own
      label="Setting up your space"
      color="var(--primary)"              // optional: it has its own color
      height={40}                         // optional: 28 to 96
      onComplete={() => toast("Done")}    // optional: runs when it reaches 100
      className="max-w-md"
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["value", "—", "Progress from 0 to 100. The fill glides to it, never faster than half the bar a second; a lower value jumps straight there. Leave it out and the bar loops on its own: it fills in calm pushes, rests full and starts over."],
  ["label", '"Loading"', 'What is loading, above the bar. Shown in capitals, and cut with … when there is no room. Pass "" to hide it.'],
  ["showValue", "true", "Shows the percentage inside the bar, at the right."],
  ["color", "its own", "One color for the fill; the deep and bright shades are mixed from it. Any CSS color, including var(--…)."],
  ["height", "40", "How tall the bar is in px, 28 to 96. The details of the fill grow with it."],
  ["duration", "8000", "Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000."],
  ["onComplete", "—", "Runs each time the bar reaches 100."],
  ["className / style, aria-*, …", "—", "On the whole loader. It fills the width it is given, so set a max width here."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/diamond-loader/diamond-loader.tsx"), "utf8");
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

  const hint = <>It loops on its own here. Watch the edge as it moves, and the light that crosses the bar at 100.</>;

  return (
    <DocsLayout slug="diamond-loader" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/diamond-loader.tsx"
        preview={<DiamondLoaderDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "diamond-loader.tsx", src: "/code/diamond-loader.tsx.json" },
          { id: "js", label: "diamond-loader.jsx", src: "/code/diamond-loader.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact loader and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where and what it
          tracks, the words, and the color with the size), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("diamond-loader", "install", installPrompt),
            promptTab("diamond-loader", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Pass your real progress as <Code>value</Code>. Without it the bar loops, which suits waits you can&apos;t measure.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "setup-progress.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>The edge is where the life is. Everything behind it moves slower and sits deeper.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The middle of the edge sits at the real progress, so half full means 50%. New tiles arrive as small diamonds and turn into squares, while light drifts across the finished ones. Around the percentage
          the fill fades back softly, so the number stays easy to read as it passes. At 100 a soft light crosses the bar
          once and the fill settles into its deeper color over about a second. When looping, the full bar rests about
          two seconds, the fill leaves quickly and the next one fades in slowly. It stops drawing when it is scrolled
          out of view or the tab is hidden. With reduced motion the bar still fills, but no light drifts across the tiles.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
