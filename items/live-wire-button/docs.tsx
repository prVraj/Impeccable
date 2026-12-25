import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { LiveWireButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/live-wire-button.json";

const USAGE = `"use client";
import { LiveWireButton } from "@/components/ui/live-wire-button";

export function HeroAction() {
  return (
    <LiveWireButton
      wireColor="var(--primary)"     // optional: the wire (default violet, ice and peach)
      color="var(--foreground)"      // optional: the pill (default near black)
      textColor="var(--background)"  // optional: the label (default soft white)
      onClick={() => start()}
    >
      Get started
    </LiveWireButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label. It stays on one line and trims with … if it runs out of room."],
  ["wireColor", "violet, ice and peach", "The wire. Its strands take this color and its close neighbors, round a white core. Any CSS color, including var(--…)."],
  ["color", "near black", "The fill of the pill. The wire is made to shine on a dark fill."],
  ["textColor", "soft white", "The label color. Set it when you change the fill."],
  ["type, disabled, aria-*, onClick, …", "type=\"button\"", "Everything a normal button takes. Disabled dims it and keeps it still."],
  ["className / style", "—", "On the button itself. It is 44px tall with 26px each side."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const ts = await readFile(join(process.cwd(), "items/live-wire-button/live-wire-button.tsx"), "utf8");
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

  const hint = <>Point at it and move along the edge. Press and hold to close the ring.</>;

  return (
    <DocsLayout slug="live-wire-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/live-wire-button.tsx"
        preview={<LiveWireButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "live-wire-button.tsx", src: "/code/live-wire-button.tsx.json" },
          { id: "js", label: "live-wire-button.jsx", src: "/code/live-wire-button.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, the wire color, and the pill and label colors), then
          fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("live-wire-button", "install", installPrompt),
            promptTab("live-wire-button", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. It takes every button prop.</Lede>
        <Tabs tabs={[{ id: "usage", label: "hero-action.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The light spreads about 18px past the edge, so give it a little room inside a box that hides overflow.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>At rest it is a plain dark pill. Point at it and a wire wakes on the far side.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Its two ends run round the border toward your pointer in 900ms and stop 36px apart. They strain to touch: now and then a thin thread jumps the gap. Move along the edge and the gap follows a breath behind you, while the strands between wander loosely off the border.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Press and the ends jump together. The strands pull tight into one clean line and a pulse of light runs round the whole ring. Let go and the wire twangs like a plucked string, then opens again. Leave and it runs back in 280ms.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          On a phone, one tap plays the whole thing. With reduced motion the ring fades in, still and closed.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
