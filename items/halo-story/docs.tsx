import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { HaloStoryDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/halo-story.json";

const USAGE = `"use client";
import { HaloStory } from "@/components/ui/halo-story";

// Your pictures, and one line for each of the six scenes.
const pictures = [
  { src: "/story/01.webp", alt: "Our team at the first launch" },
  { src: "/story/02.webp", alt: "The studio at night" },
  // ...12 to 28 pictures read best
];

export function Story() {
  return (
    <HaloStory
      images={pictures}
      lines={[
        "Every day, the web gets more screens,",
        "made faster than ever before.",
        "Pages pile up, one after another,",
        "but few of them feel alive.",
        "We make the parts that do.",
        "Let's make something for Humans once again.",
      ]}
    />
  );
}

// Or give it a height to make it its own scroll box.
// <HaloStory images={pictures} lines={lines} height={600} />`;

const PROPS: [string, string, string][] = [
  ["images", "—", "The pictures for the halo and the rows: { src, alt }. 12 to 28 read best; fewer are repeated to close the ring. Each is cropped to its card."],
  ["lines", "[]", "One line per scene, in order: the first pictures, the full halo, the rows, the gray rows, the quiet moment and the finale. Short lines read best."],
  ["finale", "first 3 images", "The three big pictures at the end: left, middle, right. Portrait pictures fit best."],
  ["height", "—", "Makes it its own scroll box this tall: 600 (px) or any CSS length like \"80vh\". Leave it out to pin it to the screen while the page scrolls."],
  ["length", "7", "How long the story is, in screens of scrolling. Fewer feels quicker, more feels calmer."],
  ["radius", "10", "Corner radius of the small pictures, in px. The big ones get 1.6 times as much."],
  ["aria-label", '"Picture story"', "Name of the scroll box for screen readers, only with a height. The lines are also read out as a list."],
  ["className / style", "—", "On the outer box. Colors come from --foreground and --background (or --fg and --bg), so it follows your theme. Set --hs-text to fix the size of the words."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/halo-story/halo-story.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/halo-story/halo-story.jsx"), "utf8");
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
      Scroll inside the box. Pictures join a halo around the words one by one, and it keeps turning clockwise as it
      fills. Keep going and the halo stretches into two rows, one above the words running right and one below running
      left, that fade to gray and leave, until three big pictures rise for the last line. Scroll back up to play it in
      reverse.
    </>
  );

  return (
    <DocsLayout slug="halo-story" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/halo-story.tsx"
        preview={<HaloStoryDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "halo-story.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "halo-story.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact story and asks only which page it goes on.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (the page, the
          pictures, the six lines and how long the story runs), then fits it to your product without changing how it moves.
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
          Pass your pictures to <Code>images</Code> and one short line per scene to <Code>lines</Code>. Leave out{" "}
          <Code>height</Code> on a page, so it pins to the screen while the page scrolls past it.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "story.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>
          Six scenes, one line each. The pictures follow your scroll, but softly: the story eases toward where you
          scrolled instead of jumping with every wheel step, so nothing ever snaps.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Everything turns one way only: clockwise. Pictures join a halo around the words one at a time, a few at
          first and then more and more, each one growing in from small while it glides forward with the turning ring,
          with a long, soft landing. The halo keeps turning clockwise as it fills, about 150 degrees in all. Then it
          stretches out into one long loop, like a conveyor belt: the top half becomes a row above the words running
          right, the bottom half a row below running left, and the loop turns round off screen at both ends. Every
          picture heads further along the way it was already going, so nothing ever turns back. As the fourth line
          arrives, the rows fade to gray over 1.6 seconds, then run off the sides the same way, quickly, fading at the
          edges. After a quiet line on its own, three big pictures rise from below in full color: the middle one
          first, the side ones fanning out from behind it and turning toward you, while the words move up to make room.
          Each line arrives word by word, every word rising and coming into focus in 1.1 seconds, 55ms apart; the line
          before it leaves in a quarter of a second. With reduced motion nothing travels: each scene fades in at its
          place in 0.22 seconds.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
