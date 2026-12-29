import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { PaperRollSliderDemo, PaperRollSliderTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/paper-roll-slider.json";

const TYPES_CODE = `// Stays where you leave it (the default)
<PaperRollSlider before="/sketch.webp" after="/page.webp" />

// Rolls back to 14 when you let go
<PaperRollSlider
  before="/sketch.webp"
  after="/page.webp"
  springBack
  defaultPosition={14}
/>`;

const USAGE = `import { PaperRollSlider } from "@/components/ui/paper-roll-slider";

export function Redesign() {
  return (
    <PaperRollSlider
      before="/case-study/sketch.webp"
      after="/case-study/page.webp"
      beforeAlt="The first pencil sketch of the page"
      afterAlt="The finished page"
      beforeLabel="Sketch"
      afterLabel="Live page"
      aspectRatio="3 / 2"           // the shape of your pictures
      className="mx-auto my-12 max-w-4xl"
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["before", "—", "The picture on the paper. A picture from another domain needs CORS headers; without them you get a simpler, flat roll."],
  ["after", "—", "The picture under the paper."],
  ["beforeAlt / afterAlt", '"Before" / "After"', "Describe the two pictures for screen readers."],
  ["beforeLabel / afterLabel", '"Before" / "After"', "The small labels in the bottom corners. Each one steps aside when the roll comes near. Pass an empty string to hide one."],
  ["defaultPosition", "50", "How much of the paper lies flat at first, 0 to 100. With springBack it also returns here."],
  ["position", "—", "Moves the roll from your own code: every new value makes it glide there. People can still drag it."],
  ["springBack", "false", "Let go and the paper rolls back to defaultPosition."],
  ["intro", "true", "The first time it is seen, the paper rolls up, a little too far, and opens again, so people know they can move it. Skipped when you set position."],
  ["aspectRatio", '"3 / 2"', "Shape of the slider. Both pictures fill it, cropped to fit."],
  ["radius", "var(--radius-2xl, 1rem)", "Corners of both pictures. Any CSS length or token."],
  ["paper", '"#f3f2ee"', "Color of the back of the paper. Any CSS color, including var(--…)."],
  ["curl", "1", "How thick the roll is, 0.6 to 1.6."],
  ["onChange", "—", "Runs with the new position, 0 to 100, when it is dragged, clicked or moved with the keys."],
  ["label", '"Compare before and after"', "Name of the slider for screen readers."],
  ["className / style", "—", "Layout for the outer box. It is as wide as its parent."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/paper-roll-slider/paper-roll-slider.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [typesHtml, usageHtml] = await Promise.all([highlight(TYPES_CODE, "tsx"), highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-rolls", title: "How it rolls" },
    { id: "props", title: "Props" },
  ];

  return (
    <DocsLayout slug="paper-roll-slider" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/paper-roll-slider.tsx"
        preview={<PaperRollSliderDemo />}
        hint={
          <>
            Drag the roll back and forth, or click anywhere and it goes there. Hold it near the top or the bottom and that
            end leads. The arrow keys work too.
          </>
        }
        files={[
          { id: "ts", label: "paper-roll-slider.tsx", src: "/code/paper-roll-slider.tsx.json" },
          { id: "js", label: "paper-roll-slider.jsx", src: "/code/paper-roll-slider.jsx.json" },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Two types. <strong className="font-medium text-[var(--fg)]">Stay</strong> keeps the roll where you leave it, like
          any before and after slider. <strong className="font-medium text-[var(--fg)]">Spring back</strong> rolls the
          paper up again when you let go, like a real sheet that has been rolled for a while. It is good for a quick look
          at how something used to be.
        </Lede>
        <PaperRollSliderTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact component and asks only where it goes and which two pictures it shows.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where and which
          pictures, the type, the paper and the labels), then fits it to your brand without changing how it rolls.
        </Lede>
        <Tabs
          tabs={[
            promptTab("paper-roll-slider", "install", installPrompt),
            promptTab("paper-roll-slider", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Give it two pictures of the same size that line up, like a sketch and the page it became. Set{" "}
          <Code>aspectRatio</Code> to their shape so nothing is cropped.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "redesign.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The roll stands a little above the picture and, at the far left, a little beside it. Leave about 40px of room
          there, and don&apos;t put the slider in a box that hides what sticks out.
        </p>
      </DocSection>

      <DocSection id="how-it-rolls" title="How it rolls">
        <Lede>It is one sheet with your picture printed on it, rolled round itself turn by turn.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The more paper is rolled up, the thicker the roll gets, and you can count its turns at the near end. The print
          shows through faintly on the back and turns with the roll. The end you hold leads and the other end follows, so a
          quick pull twists it. Let go of the Spring back type and it shoots back, runs a touch too far and settles. It draws
          only while something moves, on screen. With reduced motion there is no intro and no springing: the roll goes
          straight to where you put it.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
