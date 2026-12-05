import Link from "@/components/site/link";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { FrostButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/frost-button.json";

const USAGE = `"use client";
import { FrostButton } from "@/components/ui/frost-button";

export function GetStartedAction() {
  return (
    <FrostButton
      color="var(--gray-950)"          // optional: the fill (default near black)
      textColor="var(--gray-50)"       // optional: the label (default soft white)
      frostColor="var(--gray-100)"     // optional: the ice (default a cold white)
      onClick={() => startTour()}
    >
      Break the ice
    </FrostButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label. It stays on one line and trims with … if it runs out of room."],
  ["onClick", "—", "Runs on click, like any button. The ice starts cracking earlier, on press, so it is seen even when the click opens something at once."],
  ["color", "near black", "The fill. Any CSS color, including var(--…). Keep it dark so the ice shows."],
  ["textColor", "soft white", "The label color."],
  ["frostColor", "cold white", "The color of the haze, specks and cracks. Any CSS color, including var(--…), read again when the theme changes."],
  ["type, disabled, aria-*, …", 'type="button"', "Everything a normal button takes. Disabled dims it and stills the ice."],
  ["className / style", "—", "On the button itself. It is 48px tall with 26px each side and 14px corners. The ice stays inside it, so it needs no room around it."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/frost-button/frost-button.tsx"), "utf8");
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

  const hint = <>Press and hold it near one corner. The cracks there spread furthest, stay while you hold, and pull back fast when you let go.</>;

  return (
    <DocsLayout slug="frost-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/frost-button.tsx"
        preview={<FrostButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "frost-button.tsx", src: "/code/frost-button.tsx.json" },
          { id: "js", label: "frost-button.jsx", src: "/code/frost-button.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks two short questions (where, and the button
          and ice colors), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. The ice lives and cracks by itself.</Lede>
        <Tabs tabs={[{ id: "usage", label: "get-started-action.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The ice is drawn inside the button and never leaves it, so it fits in tight rows too. Keep the fill dark so
          the ice reads. For one more glass moment, pair it with the{" "}
          <Link className="font-medium text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]" href="/docs/glass-shatter-button">Glass Shatter button</Link>.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>At rest it is a dark button with ice on two corners, top right and bottom left: a soft frosted haze, a web of frost needles, feathers hanging in off the edges, fine specks and thin cracks. The button's edge lights up toward those corners and fades out along the sides.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The ice is alive but quiet. It slowly grows and shrinks a little, a few specks glint, and every few seconds
          one corner creaks: its cracks creep in a few px, their tips lighting up, then ease back. A mouse resting on
          the button draws the ice in a touch; phones get no hover. Press it and the cracks spread further into the
          button over about three quarters of a second, travelling and landing softly, the corner nearest your finger
          the most and the far one about two thirds as much. They stay while you hold, and when you let go they pull back
          to where they were in about a third of a second. A quick tap still shows the whole crack, rests a moment, then
          lets go. The ice is drawn inside the button and clipped to its shape, so it never reaches the page, and it
          shrinks with the button on press. Holding Enter or Space works the same, from the middle. With reduced motion
          nothing grows: the cracked ice fades in and out in place and the ice at rest stays still. It only draws while
          it is on screen. Set <Code>frostColor</Code> to change the ice.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
