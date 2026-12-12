import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { BurningGlassDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/burning-glass.json";

const USAGE = `"use client";
import { BurningGlass } from "@/components/ui/burning-glass";

export function Hero() {
  return (
    <BurningGlass className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6">
      <h1 className="text-5xl font-semibold tracking-tight">Made for humans, once again</h1>
      <a href="/components" className="rounded-full border bg-background px-5 py-2.5">
        Browse components
      </a>
    </BurningGlass>
  );
}`;

const PAGE_USAGE = `// Behind a whole page: fixed to the screen, under everything.
<BurningGlass className="fixed inset-0 -z-10" />`;

const PROPS: [string, string, string][] = [
  ["tile", "72", "Size of one glass tile, in px. The wall shows only whole tiles, centered in the box."],
  ["gap", "6", "Space between the tiles, in px. The fire shows through it as it is, without the glass."],
  ["radius", "14", "Corner radius of each tile, in px."],
  ["speed", "1", "How fast the loop plays. 1 is one loop every 18 seconds; 0.5 is half as fast; 0 holds it still."],
  ["heat", "0.5", "How much of the wall the liquid covers, from 0 (a few streams) to 1 (almost all of it). Lower it behind long text."],
  ["colors", "red, amber, pale cream", "Three CSS colors: the edge of a flame, the flame, and the pale glow where it has burnt through."],
  ["intro", "true", "The first time it comes on screen, the ring opens from a point. Off, the ring is already open."],
  ["children", "—", "Your content. It sits above the glass and works as normal: text can be selected and buttons clicked."],
  ["className / style", "—", "On the box. Give it a size (or fill its parent), and a background color if you want one: the glass is see-through."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/burning-glass/burning-glass.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [usageHtml, pageHtml] = await Promise.all([highlight(USAGE, "tsx"), highlight(PAGE_USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-burns", title: "How it burns" },
    { id: "props", title: "Props" },
  ];

  const hint = <>Watch the middle: a ring of fire opens, melts into liquid behind the glass, then gathers back into the ring. One loop takes 18 seconds. Press Reset to see the opening again.</>;

  return (
    <DocsLayout slug="burning-glass" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/burning-glass.tsx"
        preview={<BurningGlassDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "burning-glass.tsx", src: "/code/burning-glass.tsx.json" },
          { id: "js", label: "burning-glass.jsx", src: "/code/burning-glass.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact background and asks only which section it goes behind.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, how much
          fire, and its colors), then fits it to your brand without changing how the glass and the fire move.
        </Lede>
        <Tabs
          tabs={[
            promptTab("burning-glass", "install", installPrompt),
            promptTab("burning-glass", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Wrap a section&apos;s content in it and give it a size. Everything inside sits above the glass.</Lede>
        <Tabs tabs={[{ id: "usage", label: "hero.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          For a whole page, leave it empty and fix it to the screen, so it stays one screen big however long the page is.
        </p>
        <div className="mt-4">
          <Tabs tabs={[{ id: "page", label: "layout.tsx", copy: PAGE_USAGE, body: <Html html={pageHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="how-it-burns" title="How it burns">
        <Lede>
          A wall of frosted glass tiles, <Code>tile</Code> px each with a thin <Code>gap</Code> between them, with a fire
          burning slowly behind it.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The fire runs as one loop of 18 seconds, so it looks the same every time. A ring opens in the middle, slowly
          and calmly, stretches into a diagonal band, then melts into a slow liquid that spreads out to every corner and
          drifts in a wide circle. At the end the liquid gathers back into the ring and the loop starts again: red at the
          edge of the liquid, amber behind it, and a pale glow where it has burnt through. The liquid floats behind the
          wall as one piece. Every tile is thick glass over it: it magnifies the liquid only a little, bends it near its
          rim, frosts it, reflects the liquid close by along its edge, and catches a soft light on its top left corner.
          The gaps show the liquid as it is. It only plays while it is on screen and the tab is open. With reduced
          motion it is one still frame. It never catches a click or a text selection.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
