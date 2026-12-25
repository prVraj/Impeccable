import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { LodestoneButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/lodestone-button.json";

const USAGE = `"use client";
import { LodestoneButton } from "@/components/ui/lodestone-button";

export function CreateAction() {
  return (
    <LodestoneButton
      filingsColor="var(--foreground)"  // optional: the filings (default: the page's text color)
      color="var(--background)"         // optional: the plate (default: the page background)
      onClick={() => create()}
    >
      Create
    </LodestoneButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label. It stays on one line and trims with … if it runs out of room."],
  ["filingsColor", "the page's text color", "The filings. Any CSS color, including var(--…). By default they are dark on a light page and light on a dark one."],
  ["color", "the page background", "The plate they lie on. Pick one the filings stand out on."],
  ["textColor", "same as the filings", "The label color."],
  ["type, disabled, aria-*, onClick, …", "type=\"button\"", "Everything a normal button takes. Disabled dims it and keeps it still."],
  ["className / style", "—", "On the button itself. It is 48px tall with 34px each side and 14px corners. Change the corners with border-radius and the outline follows."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const ts = await readFile(join(process.cwd(), "items/lodestone-button/lodestone-button.tsx"), "utf8");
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

  const hint = <>Move over it to push the filings away. Press and hold to pull them in.</>;

  return (
    <DocsLayout slug="lodestone-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/lodestone-button.tsx"
        preview={<LodestoneButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "lodestone-button.tsx", src: "/code/lodestone-button.tsx.json" },
          { id: "js", label: "lodestone-button.jsx", src: "/code/lodestone-button.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, the color of the filings, and the plate and label colors), then
          fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("lodestone-button", "install", installPrompt),
            promptTab("lodestone-button", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. It takes every button prop.</Lede>
        <Tabs tabs={[{ id: "usage", label: "create-action.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Filings stand up to 14px past the edge, so give it a little room inside a box that hides overflow.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>At rest, hundreds of filings lie along the edge and draw the outline.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Your pointer is a magnet. As it comes over, the filings near it are pushed out into a ring and stand on end in small spikes, and more of them show up from the plate. Each one moves at its own pace, so the ring trails and closes behind you.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Press and the magnet turns over. The filings on the plate rush in toward the tip, and the outline leans in with them without leaving its place. Let go and they burst outward, then settle back into the outline.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The filings stay faint behind the label, so it always reads. On a phone, a tap plays the pull and the burst. With reduced motion the outline only gets stronger.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
