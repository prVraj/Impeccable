import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { ChipTraceButtonDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/chip-trace-button.json";

const USAGE = `"use client";
import { ChipTraceButton } from "@/components/ui/chip-trace-button";

export function NewProjectAction() {
  return (
    <ChipTraceButton
      color="var(--gray-950)"          // optional: the fill (default near black)
      textColor="var(--gray-50)"       // optional: the label and plus (default white)
      glowColor="var(--foreground)"    // optional: the traces behind it (default your text color around it)
      icon={true}                      // optional: the plus before the label
      onClick={() => createProject()}
    >
      Create New
    </ChipTraceButton>
  );
}`;

const PROPS: [string, string, string][] = [
  ["children", "—", "The label. It stays on one line and trims with … if it runs out of room."],
  ["onClick", "—", "Runs on click, like any button. The board starts earlier, on press, so it is seen even when the click opens something at once."],
  ["color", "near black", "The fill. Any CSS color, including var(--…). The board is drawn only around the button, never on it."],
  ["textColor", "white", "The label and plus color."],
  ["glowColor", "your text color", "The color the traces take. By default the text color around the button, so they show dark on a light page and light on a dark page. Read again on every click, so it follows light and dark mode."],
  ["icon", "true", "Shows the small plus before the label."],
  ["type, disabled, aria-*, …", 'type="button"', "Everything a normal button takes. Disabled dims it and the board never shows."],
  ["className / style", "—", "On the button itself. It is 44px tall with 18px each side and 8px corners. The board reaches 40px above and below it and 56px to each side."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/chip-trace-button/chip-trace-button.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/chip-trace-button/chip-trace-button.jsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [tsHtml, jsHtml, usageHtml] = await Promise.all([
    highlight(ts, "tsx"),
    highlight(js, "jsx"),
    highlight(USAGE, "tsx"),
  ]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = <>Press and hold different spots on it. A few traces draw out from wherever you press, stay while you hold, and leave fast when you let go.</>;

  return (
    <DocsLayout slug="chip-trace-button" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/chip-trace-button.tsx"
        preview={<ChipTraceButtonDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "chip-trace-button.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "chip-trace-button.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact button and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, the button
          and trace colors, and the plus), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", copy: installPrompt, body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", copy: blendPrompt, body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Use it like any button. The board plays on every press by itself.</Lede>
        <Tabs tabs={[{ id: "usage", label: "new-project-action.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The board is drawn behind the button, 40px above and below it and 56px to each side, so give it that room inside a box that hides overflow. Near the side of the window it is trimmed, so the page never scrolls sideways.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>At rest it is a plain black button with a thin light edge, a lit top line and a small shadow. The circuit board around it is invisible.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The button sits on the board like a chip. On every side, a few single traces and pairs 5px apart leave its edge
          like pins and bend outward together at 45 degrees. Each one fades along its length, brightest at the button and
          gone at its end, so it melts into the page and gives depth. It moves in slow and calm,
          out fast. It starts the moment you press, as the button shrinks. The pins nearest your finger start first and the farthest up to 240ms later. Each trace
          draws itself outward over about 0.8 seconds with a small bright tip, easing off, travelling and landing softly,
          and dissolving into the page as it reaches out. The board stays for as long as you hold the button down, and
          when you let go it leaves in about a quarter of a second, from the spot you pressed outward. A quick tap still
          draws the whole board, rests a moment, then leaves. A new press sends the old board out at once. Pressing shrinks only the button,
          never the board. Nothing moves inside the button. The traces take your text color, so they read as dark lines
          on a light page and as a light glow on a dark one. Holding Enter or Space works the same, from the middle. With reduced motion
          nothing draws or travels: the finished board fades in softly in place, rests and leaves. The board is the same
          every time for the same button size, like a real chip, and it is drawn only while it shows. Set{" "}
          <Code>glowColor</Code> to change its color.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
