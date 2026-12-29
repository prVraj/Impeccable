import type { CommitDay } from "./commit-bars";

/** A made-up year of commits on Impeccable UI. The same numbers every time, so the server and the browser agree. */
const WORKED_ON = [
  "Burning Screen", "Agent Draw", "Text mirroring", "Password Strength", "Spindle Gallery", "Kitcut button", "Click Pop",
  "Rolling clock", "Stitch Grid", "Halo Story", "Scan Upload", "Satellite Gallery", "Puzzle Refresh", "Paper Roll Slider",
];
const END = Date.UTC(2026, 11, 29);
const LENGTH = 366;

function sample(): CommitDay[] {
  let seed = 20261229;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: LENGTH }, (_, i) => {
    const ms = END - (LENGTH - 1 - i) * 86400000;
    const weekday = new Date(ms).getUTCDay();
    const season = 0.75 + 0.35 * Math.sin(i / 19) + 0.3 * Math.sin(i / 47 + 2) + (i / LENGTH) * 0.35;
    const away = i > 173 && i < 184; // ten days off in June
    let count = away ? 0 : Math.round(season * (weekday === 0 || weekday === 6 ? 5 : 17) * (0.35 + rand() * 1.1));
    if (!away && rand() > 0.965) count = Math.round(count * 1.9 + 9); // a launch day
    if (rand() > 0.94) count = 0;
    // Most work happens in the afternoon, with a second wind at night.
    const noon = 13 + Math.floor(rand() * 5);
    const night = 21 + Math.floor(rand() * 3);
    const hours = new Array<number>(24).fill(0);
    for (let n = 0; n < count; n++) {
      const late = rand() > 0.68;
      const h = Math.round((late ? night : noon) + (rand() + rand() - 1) * (late ? 2 : 5));
      hours[Math.min(23, Math.max(7, h))]++;
    }
    const day: CommitDay = { date: new Date(ms).toISOString().slice(0, 10), count, hours };
    if (count) day.details = [{ label: "Worked on", value: WORKED_ON[Math.min(WORKED_ON.length - 1, Math.floor((i / LENGTH) * WORKED_ON.length))] }];
    return day;
  });
}

export const YEAR = sample();
