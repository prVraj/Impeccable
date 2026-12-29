import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { CommitBarsDemo, CommitBarsTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import { BY_DAY, GIT, GITHUB, PAGE } from "./real-data";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/commit-bars.json";

const TYPES_CODE = `// Starts in 3D, with a switch to 2D and Bar (the default)
<CommitBars days={days} />

// Starts flat
<CommitBars days={days} defaultView="2d" />

// Only the weekly bars, without a switch
<CommitBars days={days} defaultView="bar" views={["bar"]} />`;

const USAGE = `import { CommitBars, type CommitDay } from "@/components/ui/commit-bars";

const days: CommitDay[] = [
  { date: "2026-12-28", count: 21 },
  {
    date: "2026-12-29",
    count: 10,
    // 24 numbers, midnight to 11 PM. They draw the small chart and name the peak time.
    hours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 2, 1, 0, 4, 1, 0, 0, 0, 0, 0, 1, 0, 0],
    // Any rows of your own.
    details: [{ label: "Worked on", value: "Checkout" }],
  },
  // …the rest of the year
];

export function MyYear() {
  return <CommitBars days={days} profile={{ label: "GitHub", href: "https://github.com/you" }} />;
}`;

const PROPS: [string, string, string][] = [
  ["days", "—", "One entry per day: date (\"2026-12-29\") and count, plus hours and details if you have them. Days you leave out count as 0."],
  ["days[].hours", "—", "24 numbers from midnight. They draw the day's chart and name its peak time. Without them the card leaves both out."],
  ["days[].details", "—", "Your own rows on that day's card: a list of { label, value }."],
  ["defaultView", '"3d"', '"3d", "2d" or "bar". Where it starts.'],
  ["view / onViewChange", "—", "Set the view from your own code, and hear when the switch is used."],
  ["views", '["3d", "2d", "bar"]', "Which views the switch offers. With one there is no switch."],
  ["facts", '["peak", "streak", "usual"]', "The rows on the card, in this order. An empty list leaves only your own details."],
  ["onSelect", "—", "Runs with the day when a bar opens, and with null when it closes. In Bar it gets the first day of the week."],
  ["profile", "—", "A link after the dates: { label, href }."],
  ["color", "your text color", "Color of the busiest bars; quieter days fade toward the page. Any CSS color, including var(--…)."],
  ["accent", "violet", "Color of the open bar and the peak hour."],
  ["height", "1", "How tall the 3D bars stand, 0.4 to 1.6."],
  ["turn / tilt", "-8 / 34", "Where the 3D view starts, in degrees: how far it is turned, and how far you look down on it."],
  ["weekStart", "0", "First day of the week: 0 Sunday, 1 Monday."],
  ["header / footer", "true", "The total, dates and link above the chart; the legend, the arrows and the turn button below it."],
  ["intro", "true", "The bars grow from left to right the first time they are seen."],
  ["locale / hour12", '"en-US"', "How dates, numbers and hours are written."],
  ["labels", "—", "Your own words for the texts you see, like { commit, commits, views, peak, streak }."],
  ["className / style", "—", "Layout for the outer box. It is as wide as its parent."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/commit-bars/commit-bars.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [typesHtml, usageHtml, gitHtml, byDayHtml, pageHtml, githubHtml] = await Promise.all([
    highlight(TYPES_CODE, "tsx"),
    highlight(USAGE, "tsx"),
    highlight(GIT, "bash"),
    highlight(BY_DAY, "ts"),
    highlight(PAGE, "tsx"),
    highlight(GITHUB, "ts"),
  ]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "real-data", title: "Your real data" },
    { id: "props", title: "Props" },
  ];

  return (
    <DocsLayout slug="commit-bars" sections={SECTIONS}>
      <PageTitle
        name={info.name}
        description={info.description}
        credit={
          <>
            Ideation from{" "}
            <a
              href="https://x.com/_asius"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]"
            >
              @Bobby
            </a>
          </>
        }
        tags={info.tags}
      />

      <Showcase
        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/commit-bars.tsx"
        preview={<CommitBarsDemo />}
        hint={
          <>
            Click a bar to open its day. In 3D, drag to turn the year round. The switch moves the same bars from 3D to flat
            to one bar a week. The numbers here are a sample.
          </>
        }
        files={[
          { id: "ts", label: "commit-bars.tsx", src: "/code/commit-bars.tsx.json" },
          { id: "js", label: "commit-bars.jsx", src: "/code/commit-bars.jsx.json" },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Three views of the same blocks. <strong className="font-medium text-[var(--fg)]">3D</strong> gives every day a bar
          as tall as its commits. <strong className="font-medium text-[var(--fg)]">2D</strong> is the flat calendar, seen
          from straight above. <strong className="font-medium text-[var(--fg)]">Bar</strong> stacks the seven days of a week
          into one bar, and point at it and it comes apart into its days. A click opens the card in all three.
        </Lede>
        <CommitBarsTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact component and asks only where it goes and whose commits it shows.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where and whose commits,
          the first view, the colors and what the card says), then fits it to your brand without changing how it moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("commit-bars", "install", installPrompt),
            promptTab("commit-bars", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Give it a list of days. Only <Code>date</Code> and <Code>count</Code> are needed. Add <Code>hours</Code> and the
          card also shows when that day was busiest.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "my-year.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          On a phone about five months fit, and the slider under the chart moves through the rest of the year. With the
          keyboard, the arrow keys walk through the days, Enter opens one, Escape closes it, and Shift with an arrow key
          turns the 3D view.
        </p>
      </DocSection>

      <DocSection id="real-data" title="Your real data">
        <Lede>
          GitHub&apos;s calendar tells you how many contributions a day had, but not at what time. So there are two ways, and
          the peak time needs the first one.
        </Lede>
        <p className="mb-4 max-w-prose text-copy-16 text-[var(--muted)]">
          <strong className="font-medium text-[var(--fg)]">From your commits, with the peak time.</strong> Git knows the time
          of every commit. Save the times to a file, add the small helper in the second tab, and it turns them into days with hours.
        </p>
        <Tabs
          tabs={[
            { id: "git", label: "Terminal", copy: GIT, body: <Html html={gitHtml} /> },
            { id: "by-day", label: "lib/commits-by-day.ts", copy: BY_DAY, body: <Html html={byDayHtml} /> },
            { id: "page", label: "page.tsx", copy: PAGE, body: <Html html={pageHtml} /> },
          ]}
        />
        <p className="mt-6 mb-4 max-w-prose text-copy-16 text-[var(--muted)]">
          <strong className="font-medium text-[var(--fg)]">From your GitHub profile, without it.</strong> One request on your
          server brings the same numbers your profile shows. The card then leaves the peak time out.
        </p>
        <Tabs tabs={[{ id: "github", label: "github-days.ts", copy: GITHUB, body: <Html html={githubHtml} /> }]} />
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
