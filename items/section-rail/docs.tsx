import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { SectionRailDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/section-rail.json";

const USAGE = `"use client";
import { SectionRail } from "@/components/ui/section-rail";

// Each section has a name and what it holds. Leave out height and it follows the page scroll.
export function Story() {
  return (
    <SectionRail
      sections={[
        { title: "Intro", content: <Intro /> },
        { title: "Features", content: <Features /> },
        { title: "Pricing", content: <Pricing />, id: "pricing" },
        { title: "Get started", content: <GetStarted /> },
      ]}
    />
  );
}

// Or give it a height to make it its own scroll box.
// <SectionRail sections={sections} height={560} aria-label="Our story" />`;

const PROPS: [string, string, string][] = [
  ["sections", "—", "The sections, top to bottom: { title, content, id? }. The title is shown in capitals; write it as normal."],
  ["height", "—", "Makes it its own scroll box this tall: 560 (px) or any CSS length like \"70vh\". Leave it out to follow the page scroll."],
  ["keep", "2", "How many earlier titles stay above the current one. Older ones fade away."],
  ["ruler", "true", "The thin ruler at the right edge: tick marks, a numbered mark where each section starts, and the line that reads 02/05."],
  ["aria-label", '"Sections"', "Name of the scroll box for screen readers, only with a height. Each section also gets its title as a hidden heading."],
  ["className / style", "—", "On the outer box. Colors come from --foreground and --background (or --fg and --bg), so it follows your theme."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/section-rail/section-rail.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/section-rail/section-rail.jsx"), "utf8");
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

  const hint = (
    <>
      Scroll inside the box. When a section reaches the top, its name rises from the gray list and grows, letter by
      letter, into the big title, while the one before it eases down to small and gray. Click any gray name to glide
      there, and scroll back up to see it play in reverse.
    </>
  );

  return (
    <DocsLayout slug="section-rail" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/section-rail.tsx"
        preview={<SectionRailDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "section-rail.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "section-rail.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact rail and asks only which page it goes on.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (the page, the section
          names, the type and how many earlier titles stay), then fits it to your product without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", copy: installPrompt, body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", copy: blendPrompt, body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Pass your sections to <Code>sections</Code>, each with a short <Code>title</Code>. Leave out <Code>height</Code>{" "}
          on a long page, so it follows the page scroll. Short titles of one or two words read best as the big title.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "story.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>
          Every name has two places: the small gray list at the bottom, and the title at the top. Both sit on calm,
          solid bands, so your own text never runs under them.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          When a section&apos;s top reaches the top of the view, its name rises from the gray list and grows to the big,
          full-strength title in 1.4 seconds. It starts softly, never jumps, and settles with a long, gentle landing, and
          its letters start 32ms apart, left to right, so the word grows like a soft wave. At the same time the title
          before it eases down to the small gray size in 1.1 seconds and sits above it; two earlier titles stay, older ones
          fade away. Scroll back up and every move reverses, a little quicker, in 0.6 seconds. A gray name you point at
          turns full strength, and a click glides the page to that section in 0.9 to 1.7 seconds, depending on how far
          it goes; a wheel or touch from you stops the glide at once. Every move is a CSS
          transition on transform and opacity only, so the browser runs it smoothly. With reduced motion nothing moves:
          each name fades out and back in at its new place in 0.22 seconds.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
