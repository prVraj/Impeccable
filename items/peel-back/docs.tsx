import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { PeelBackDemo, PeelBackTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/peel-back.json";

const TYPES_CODE = `// Ribbed film over one picture (the default)
<PeelBack after="/cover.webp" />

// Frosted film
<PeelBack after="/cover.webp" film="frosted" />

// A print of another picture, with a paper back
<PeelBack before="/old-photo.webp" after="/new-photo.webp" />`;

const USAGE = `import { PeelBack } from "@/components/ui/peel-back";

export function Teaser() {
  return (
    <PeelBack
      after="/launch/cover.webp"
      afterAlt="The new Impeccable UI home page on a laptop"
      aspectRatio="4 / 5"           // the shape of your picture
      className="mx-auto mt-12 mb-28 max-w-sm"
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["after", "—", "The picture underneath. A picture from another domain needs CORS headers; without them the before is cut along a straight diagonal instead."],
  ["before", "—", "The picture printed on the sheet. Leave it out for a clear film over the after picture."],
  ["film", '"ribbed"', 'The kind of film when there is no before: "ribbed" like fluted glass, or "frosted".'],
  ["afterAlt / beforeAlt", '"After" / "Before"', "Describe the pictures for screen readers."],
  ["defaultPeel", "30", "How much is peeled off at rest, 0 to 100."],
  ["peel", "—", "Moves the sheet from your own code: every new value makes it glide there. People can still pull it."],
  ["stay", "false", "The sheet stays where people let go, instead of lying down again or falling open."],
  ["intro", "true", "The first time it is seen, the corner peels back from 0. Skipped when you set peel."],
  ["aspectRatio", '"4 / 5"', "Shape of the picture. Pictures fill it, cropped to fit."],
  ["radius", "var(--radius-xl, .75rem)", "Corners of the picture and the sheet. Any CSS length or token."],
  ["frost", "1", "How strongly the film blurs, 0.3 to 2."],
  ["paper", '"#f4f2ed"', "Color of the back of a print. Any CSS color, including var(--…)."],
  ["onChange", "—", "Runs with the new value, 0 to 100, when it is pulled, tapped or moved with the keys."],
  ["label", '"Peel back the before picture"', "Name of the control for screen readers."],
  ["className / style", "—", "Layout for the outer box. It is as wide as its parent."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/peel-back/peel-back.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [typesHtml, usageHtml] = await Promise.all([highlight(TYPES_CODE, "tsx"), highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-peels", title: "How it peels" },
    { id: "props", title: "Props" },
  ];

  return (
    <DocsLayout slug="peel-back" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/peel-back.tsx"
        preview={<PeelBackDemo />}
        hint={
          <>
            Pull the corner to peel the sheet off. Let go past half and it falls open, let go sooner and it lies down
            again. A tap or the arrow keys work too.
          </>
        }
        files={[
          { id: "ts", label: "peel-back.tsx", src: "/code/peel-back.tsx.json" },
          { id: "js", label: "peel-back.jsx", src: "/code/peel-back.jsx.json" },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Three sheets. <strong className="font-medium text-[var(--fg)]">Ribbed film</strong> is fluted glass over one
          picture; its ribs turn over with the loose part and cross the ones below.{" "}
          <strong className="font-medium text-[var(--fg)]">Frosted film</strong> is calmer, for soft or busy photos.{" "}
          <strong className="font-medium text-[var(--fg)]">Print</strong> is for a real before and after: give it two
          pictures that line up and the first one is printed on paper, with a bare back.
        </Lede>
        <PeelBackTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact component and asks only where it goes and which picture it uncovers.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where and which
          picture, the sheet, how much is peeled off and what happens on letting go), then fits it to your brand without
          changing how it peels.
        </Lede>
        <Tabs tabs={[promptTab("peel-back", "install", installPrompt), promptTab("peel-back", "blend", blendPrompt)]} />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          One strong photo is enough: the film is made from it. For a before and after, add <Code>before</Code> with a
          picture of the same size where everything sits in the same place.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "teaser.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The loose part hangs a little over the left side and below the picture, and fades out there. Leave about 40px of
          room on the left and a fifth of its height below. On a narrow phone it uses only the room there is, so the page
          never scrolls sideways.
        </p>
      </DocSection>

      <DocSection id="how-it-peels" title="How it peels">
        <Lede>It is one sheet stuck on your picture, and only its corner is yours to move.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The sheet runs up round a soft bend and lies back over itself, and the fold turns with your hand: pull left and
          it stands upright, pull down and it lies level. A quick pull opens the bend a little. It opens slowly and lies
          down faster. It draws only while something moves, on screen. With reduced motion there is no intro and no
          gliding: the sheet goes straight to where you put it.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
