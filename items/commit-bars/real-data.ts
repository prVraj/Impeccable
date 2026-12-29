/** The two ways to fill Commit Bars with real numbers. Shown on the docs page and written into both prompts. */

export const GIT = `# In your project: the time of every commit you made in the last year
git log --since="1 year ago" --author="you@example.com" --format=%aI > commits.txt`;

export const BY_DAY = `// Counts commit times per day and per hour. A time looks like "2026-12-29T23:07:53+05:30",
// so the hour in it is the one on your own clock.
export function commitsByDay(times: string[]) {
  const days = new Map<string, { date: string; count: number; hours: number[] }>();
  for (const time of times) {
    const date = time.slice(0, 10);
    const day = days.get(date) ?? { date, count: 0, hours: new Array<number>(24).fill(0) };
    day.count++;
    day.hours[Number(time.slice(11, 13))]++;
    days.set(date, day);
  }
  return [...days.values()];
}`;

export const PAGE = `import { readFileSync } from "node:fs";
import { CommitBars } from "@/components/ui/commit-bars";
import { commitsByDay } from "@/lib/commits-by-day";

const times = readFileSync("commits.txt", "utf8").split("\\n").filter(Boolean);
const days = commitsByDay(times);

export default function Page() {
  return <CommitBars days={days} />;
}`;

export const GITHUB = `// Runs on the server. GITHUB_TOKEN is a personal access token; never send it to the browser.
type Week = { contributionDays: { date: string; contributionCount: number }[] };

export async function githubDays(login: string) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: \`Bearer \${process.env.GITHUB_TOKEN}\` },
    body: JSON.stringify({
      query: \`query ($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar { weeks { contributionDays { date contributionCount } } }
          }
        }
      }\`,
      variables: { login },
    }),
  });
  if (!res.ok) throw new Error(\`GitHub answered \${res.status}\`);
  const { data } = await res.json();
  const weeks: Week[] = data.user.contributionsCollection.contributionCalendar.weeks;
  return weeks.flatMap((week) => week.contributionDays.map((day) => ({ date: day.date, count: day.contributionCount })));
}

// These are contributions (commits, pull requests, issues, reviews), so call them that:
// <CommitBars days={days} labels={{ commit: "contribution", commits: "contributions" }} />`;
