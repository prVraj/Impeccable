import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { StardustLoaderDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/stardust-loader.json";

const USAGE = `"use client";
import { StardustLoader } from "@/components/ui/stardust-loader";

export function ExportProgress({ percent }: { percent: number }) {
  return (
    <StardustLoader
      value={percent}                                   // 0 to 100; leave it out to loop on its own
      stages={["Collecting", "Rendering", "Packing", "Ready"]}  // optional: names above the bar, the last one at 100
      colors={["#2ec4f5", "#2a86ff", "#7650ff", "#481de8"]}     // optional: the color journey, start to finish
      onComplete={() => toast("Export ready")}          // optional: runs when it reaches 100
      className="max-w-sm"
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["value", "—", "Progress from 0 to 100. The fill glides to it, never faster than about half the bar a second. Leave it out and the bar loops on its own: it fills in calm pushes, finishes with its stars, rests and starts over."],
  ["stages", '["Starting", "Warming up", "Building", "Picking up", "Almost there", "Done"]', "The names above the bar, from first to last. All but the last share 0 to 99 evenly; the last shows only at 100, in the finish colors. Pass null to hide them."],
  ["showValue", "true", "Shows the percentage at the right, above the bar."],
  ["colors", '["#2ec4f5", "#2a86ff", "#7650ff", "#481de8"]', "The color journey, 3 to 6 colors. The bar travels through all but the last while it fills; at 100 it deepens to the last one, lit by a lighter shade of the one before it. Any CSS color, including var(--…)."],
  ["height", "22", "How tall the bar is in px, 12 to 40. The handle is 8px taller."],
  ["duration", "7000", "Looping only: how long one fill from 0 to 100 takes, in ms, 3000 to 30000."],
  ["onComplete", "—", "Runs each time the bar reaches 100."],
  ["className / style, aria-*, …", "—", "On the outer box. It fills the width it is given, so set a max width here."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/stardust-loader/stardust-loader.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [usageHtml] = await Promise.all([highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = <>It loops on its own here. Watch the color turn from sky blue to violet as it fills, and what happens at 100%.</>;

  return (
    <DocsLayout slug="stardust-loader" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/stardust-loader.tsx"
        preview={<StardustLoaderDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "stardust-loader.tsx", src: "/code/stardust-loader.tsx.json" },
          { id: "js", label: "stardust-loader.jsx", src: "/code/stardust-loader.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact loader and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where and what it
          tracks, the stage names, the color journey, and the size), then fits it to your product without changing how
          it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("stardust-loader", "install", installPrompt),
            promptTab("stardust-loader", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Pass your real progress as <Code>value</Code>. Without it the bar loops, which suits waits you can&apos;t measure.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "export-progress.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>One color journey while it fills, and one finish at 100.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The fill starts a cool sky blue with a white handle riding its head. As it grows, the head leads the color
          and the tail follows a step behind, so past the middle the bar runs from sky blue at the start to a deeper
          blue at the handle. From a little over half, slow diagonal bands of light start drifting through it, and
          near the end the first few faint stars appear behind the handle while the head leans into violet. The
          stage name above the bar changes as it passes each step, fading up softly. At 100 the handle melts into the
          end of the bar in a quarter of a second, a soft light runs back along it, and the whole bar deepens to a
          night violet over about three quarters of a second. Then stars pop in from the end of the bar back to its
          start, a few of them four pointed sparks, and they keep twinkling and drifting slowly while it rests. The
          last stage name shows in the finish colors with a slow shine. When looping, the starry bar rests about three
          seconds, fades out quickly and the empty bar fades back in slowly. It stops drawing when it is scrolled out
          of view or the tab is hidden. With reduced motion the colors still change and the stars still show, but
          nothing slides, drifts or twinkles.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
