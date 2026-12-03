import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { DotBoardButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/dot-board-button.json";

const USAGE = `"use client";
import { useState } from "react";
import { DotBoardButton } from "@/components/ui/dot-board-button";

export function InstallAction() {
  const [copied, setCopied] = useState(false);
  return (
    <DotBoardButton
      color="var(--foreground)"      // optional: the lit dots and the frame
      background="var(--background)" // optional: the fill
      onClick={() => {
        navigator.clipboard.writeText("npx shadcn@latest add https://impeccable-ui.com/r/dot-board-button.json");
        setCopied(true);
      }}
    >
      {copied ? "Copied" : "Copy command"}
    </DotBoardButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label, spelled in dots. Letters show as capitals, like a real light board, and screen readers hear your words as written. A label too long for the button scrolls through it slowly. Change it and the old words switch off as the new ones are written in."],
  ["color", "near black / near white", "The lit dots and the frame with its four corner squares. Any CSS color, including var(--…). By default it picks near black on a light fill and near white on a dark one. The dim dots are this color, faded."],
  ["background", "white / near black", "The fill. By default white in light mode and near black in dark mode (it follows a .dark class or data-theme=\"dark\" on the page)."],
  ["onClick, type, disabled, …", 'type="button"', "Everything a normal button takes. Disabled fades it and stops the hover and the click band."],
  ["className / style", "—", "On the button itself. It is 50px tall and as wide as its label needs, with 8 dim columns either side of the words. Pass style={{ width: \"100%\" }} for a full-width button: the label stays centred."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/dot-board-button/dot-board-button.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/dot-board-button/dot-board-button.jsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [tsHtml, jsHtml, usageHtml] = await Promise.all([highlight(ts, "tsx"), highlight(js, "jsx"), highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = <>Hover the button to quiet the dim dots, then click it to send a band of light across the dots and rewrite its label. On a phone, press and tap it.</>;

  return (
    <DocsLayout slug="dot-board-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/dot-board-button.tsx"
        preview={<DotBoardButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "dot-board-button.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "dot-board-button.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, the dot and
          fill colors, and what the label says after a click), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", copy: installPrompt, body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", copy: blendPrompt, body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. Everything has a default. Give it a short label: two or three words read best.</Lede>
        <Tabs tabs={[{ id: "usage", label: "install-action.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The corner squares reach 4px past the frame, so leave a little room round the button inside a box with{" "}
          <Code>overflow: hidden</Code>.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>
          A square button drawn like a small light board: a grid of tiny round dots, all dimmed, with the dots that spell
          the label lit bright. A thin straight frame runs round it with a solid square on each corner.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          When it first comes into view, the dim dots wake up and the label is written in column by column, left to right,
          in about a second. Hover it and the dim dots sink slowly into the dark, to under a third of their brightness, so
          only the label stays lit; the frame never moves. Move away and they come back quickly. Click it and a band of light rolls out across the
          dots from the spot you pressed: each dot lights up gently as the band reaches it and goes out fast once it has
          passed. Quick clicks overlap, up to three bands at once. Change the label and the old words switch off in a
          blink, then the new ones are written in, while the button eases to its new width. A label too long for the
          button scrolls through it one dot at a time, like a real light board. In light mode the lit dots are near black
          on white; in dark mode they are near white on black with a faint glow. On a phone, pressing quiets the dots the
          same way and the tap sends the band from your finger. The keyboard sends it from the middle and its focus
          quiets the dots too. With reduced motion, the label shows at once and a click brightens the dim dots
          for a moment without anything travelling. Nothing is drawn while it is still or off screen.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
