import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { MeteorStripesDemo, MeteorStripesTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/meteor-stripes.json";

const TYPES_CODE = `<MeteorStripes direction="down" />  // stars fall from the top right to the bottom left (the default)
<MeteorStripes direction="up" />    // stars rise from the bottom left to the top right`;

const USAGE = `"use client";
import { MeteorStripes } from "@/components/ui/meteor-stripes";

export function Hero() {
  return (
    <MeteorStripes className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6">
      <h1 className="text-5xl font-semibold tracking-tight">Animations that blend right in</h1>
      <a href="/components" className="rounded-full border px-5 py-2.5">
        Browse components
      </a>
    </MeteorStripes>
  );
}`;

const PAGE_USAGE = `// Behind a whole page: fixed to the screen, under everything.
<MeteorStripes className="fixed inset-0 -z-10" />`;

const PROPS: [string, string, string][] = [
  ["direction", '"down"', 'Which way the stars run along the stripes: "down" falls from the top right to the bottom left, "up" rises the other way.'],
  ["gap", "12", "Distance between stripes, in px, measured straight across them (4 to 200). The stripes are centred, so both sides match."],
  ["density", "1", "How many stars a shower keeps on screen: 1 is 3 to 5 at once, 2 is twice as many, 0 turns them off and leaves only the stripes."],
  ["color", "the text color", "Color of the stripes and the stars. Stripes are drawn at 7% of it and a star's head at 70%, so pass a full color."],
  ["children", "—", "Your content. It sits above the stripes and works as normal: text can be selected and buttons clicked."],
  ["className / style", "—", "On the box. Give it a size (or fill its parent), and a background color if you want one: the stripes have none."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/meteor-stripes/meteor-stripes.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/meteor-stripes/meteor-stripes.jsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [tsHtml, jsHtml, typesHtml, usageHtml, pageHtml] = await Promise.all([
    highlight(ts, "tsx"),
    highlight(js, "jsx"),
    highlight(TYPES_CODE, "tsx"),
    highlight(USAGE, "tsx"),
    highlight(PAGE_USAGE, "tsx"),
  ]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = <>Watch the stripes for a moment: 3 to 5 stars run down them for 10 seconds, then the stripes rest for 2.</>;

  return (
    <DocsLayout slug="meteor-stripes" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase

        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/meteor-stripes.tsx"
        preview={<MeteorStripesDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "meteor-stripes.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "meteor-stripes.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Two directions. <strong className="font-medium text-[var(--fg)]">Falling</strong> stars run from the top right
          down to the bottom left, like real shooting stars. <strong className="font-medium text-[var(--fg)]">Rising</strong>{" "}
          stars run the other way, up along the same stripes. Both run in the
          same showers.
        </Lede>
        <MeteorStripesTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact background and asks only which section it goes behind.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, which way
          and how many stars, and the color), then fits it to your brand without changing how the stars move.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", copy: installPrompt, body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", copy: blendPrompt, body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Wrap a section&apos;s content in it and give it a size. Everything inside sits above the stripes.</Lede>
        <Tabs tabs={[{ id: "usage", label: "hero.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          For a whole page, leave it empty and fix it to the screen, so it stays one screen big however long the page is.
        </p>
        <div className="mt-4">
          <Tabs tabs={[{ id: "page", label: "layout.tsx", copy: PAGE_USAGE, body: <Html html={pageHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>
          At rest it is a field of thin diagonal stripes, so faint you almost only feel them. Every <Code>gap</Code> px
          there is one stripe, running from the bottom left to the top right.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The stars come in showers. For 10 seconds, 3 to 5 stars are on screen at once. They come in one by one, about
          half a second to a second apart, each on its own stripe and placed as far from the others as it can be, so they
          spread across the whole box instead of gathering on one side. Each one is exactly as thin as its stripe, with a
          small bright head and a short tail that fades behind it, so it never leaves its line. It starts quick, slows
          toward the end of its run and fades out about 3 seconds after it appeared. Then the stripes rest, empty, for 2
          seconds, and the next shower starts. It never reacts to the pointer and never
          catches a click or a text selection. It works the same on phones. With reduced motion only the stripes show.
          Nothing runs while it is off screen or the tab is in the background.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
