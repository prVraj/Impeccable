import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { SatelliteGalleryDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/satellite-gallery.json";

const USAGE = `"use client";
import { SatelliteGallery, type SatelliteImage } from "@/components/ui/satellite-gallery";

const photos: SatelliteImage[] = [
  { src: "/about/portrait.webp", alt: "Me at my desk, laughing" }, // the first one starts in the middle
  { src: "/about/studio.webp", alt: "Our studio on a rainy morning" },
  { src: "/about/tennis.webp", alt: "A tennis court at sunset" },
  // 7 to 10 tall pictures work best
];

export function About() {
  return <SatelliteGallery images={photos} height={520} aria-label="Photos of me" />;
}`;

const PROPS: [string, string, string][] = [
  ["images", "—", "The pictures. Each is { src, alt }. The first one starts in the middle. 7 to 10 tall pictures (about 3 by 4) work best."],
  ["active", "0", "Which picture is in the middle, counted from 0. Change it and that picture flies in, so you can tie it to a caption or a list."],
  ["onChange", "—", "Called with the picture's number when someone brings another one to the middle."],
  ["open", "—", "Leave it out and it opens on hover, tap or keyboard focus. true keeps the orbit open, false keeps the pile."],
  ["speed", "12", "How fast the orbit turns on its own, in degrees a second (12 is one turn in 30 seconds). A minus number turns it the other way, 0 keeps it still until dragged."],
  ["radius", "16", "Corner radius of the middle picture, in px. The others shrink with it."],
  ["height", "520", "Height of the gallery. Any CSS height. It fills the width it is given."],
  ["aria-label", '"Gallery"', "Name of the gallery for screen readers."],
  ["className / style", "—", "On the outer box. It has no background of its own."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/satellite-gallery/satellite-gallery.tsx"), "utf8");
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

  return (
    <DocsLayout slug="satellite-gallery" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/satellite-gallery.tsx"
        preview={<SatelliteGalleryDemo />}
        hint={
          <>
            Point at the pile to open it, or tap it on a phone. Drag to turn the orbit, flick to throw it, and click a picture
            to bring it to the middle.
          </>
        }
        files={[
          { id: "ts", label: "satellite-gallery.tsx", src: "/code/satellite-gallery.tsx.json" },
          { id: "js", label: "satellite-gallery.jsx", src: "/code/satellite-gallery.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact gallery and asks only where it goes and which pictures it shows.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where and which
          pictures, when it opens, and the pace and corners), then fits it to your brand without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("satellite-gallery", "install", installPrompt),
            promptTab("satellite-gallery", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Give it your pictures with an <Code>alt</Code> each, and a height. Put the most important one first.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "about.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Keep each picture about 600px wide, WebP. Leave the gallery some room: the wider its box, the wider the orbit. On a
          narrow phone the orbit gets taller and rounder instead.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>The picture in the middle is always whole. Nothing ever passes in front of it.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Point at the pile and the pictures leave it one after another, curving out to their places in a little over a
          second. Then they circle the middle one slowly, clockwise. In front they are big and clear, at the back they are
          small and fade a little into the page, and at the sides they turn away from you, which gives it its depth. The
          gallery measures its box and picks the biggest pictures that never touch each other or the middle one, at any
          point of the turn.
        </p>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The middle picture leans toward your pointer. Point at a circling one and the orbit almost stops, so it is easy to
          pick; click it and it trades places with the middle one, each going round the other. Grab the orbit anywhere to
          turn it by hand. Move away and the pile gathers again, faster than it opened. Pictures and text can&apos;t get
          selected while you drag. On a phone a tap opens it, and a tap on the middle picture or outside closes it. With the
          keyboard, Tab opens it, the arrow keys turn it, Enter picks and Esc closes. With reduced motion everything is in
          its place at once and nothing turns by itself.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
