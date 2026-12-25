import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { StarTrailButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/star-trail-button.json";

const USAGE = `"use client";
import { StarTrailButton } from "@/components/ui/star-trail-button";

export function Explore() {
  return (
    <StarTrailButton
      starColor="var(--primary)"     // optional: the stars (default: the label's color)
      color="var(--background)"      // optional: the pill (default: the page background)
      textColor="var(--foreground)"  // optional: the label (default: the page's text color)
      onClick={() => explore()}
    >
      Galaxy
    </StarTrailButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label. It stays on one line and trims with … if it runs out of room."],
  ["starColor", "the label's color", "The stars. About a third of them lean to a second color by themselves. Any CSS color, including var(--…)."],
  ["color", "the page background", "The pill. It never changes."],
  ["textColor", "the page's text color", "The label."],
  ["type, disabled, aria-*, onClick, …", "type=\"button\"", "Everything a normal button takes. Disabled dims it and keeps it still."],
  ["className / style", "—", "On the button itself. It is 44px tall with 30px each side."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const ts = await readFile(join(process.cwd(), "items/star-trail-button/star-trail-button.tsx"), "utf8");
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

  const hint = <>Point at it and stay a moment. Press and hold to spin the sky.</>;

  return (
    <DocsLayout slug="star-trail-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/star-trail-button.tsx"
        preview={<StarTrailButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "star-trail-button.tsx", src: "/code/star-trail-button.tsx.json" },
          { id: "js", label: "star-trail-button.jsx", src: "/code/star-trail-button.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, the star color, and the pill and label colors), then
          fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("star-trail-button", "install", installPrompt),
            promptTab("star-trail-button", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. It takes every button prop.</Lede>
        <Tabs tabs={[{ id: "usage", label: "explore.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The stars take the label's color, so they are dark in light mode and light in dark mode with nothing to set. The pill never changes color.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>Faint stars circle behind the label all the time, at about a quarter of their strength.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Point at it and the light spreads from your pointer in 780ms, until every star is at full strength. The sky glides over and turns round your pointer. The longer you stay, the longer the trails grow, like a long exposure of the night sky. The pill keeps its own color the whole time.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Press and the whole sky spins, with the trails stretched almost into full circles. Let go and it calms down over half a second. Leave and the stars dim in 280ms.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Lit stars hold back behind the label, so it always reads. On a phone the faint stars turn too, and a tap lights them, spins the sky once and dims them again. It only moves while it is on screen. With reduced motion the stars stand still and only fade brighter.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
