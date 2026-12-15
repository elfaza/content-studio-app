// A sponsored-video price range worked out from recent organic views.
// The CPM bands and floors are planning numbers from public Indonesian and global
// benchmarks (blogs and calculators), not data from real deals; edit them here.
import { dayAdd, number, type RecordData } from "./domain";
import { median, organicTop } from "./insights";
import { publishedDate } from "./performance";

export const cpmBands = {
  Instagram: [90000, 150000],
  TikTok: [150000, 300000],
} as Record<string, number[]>;
export const floors = { Instagram: 150000, TikTok: 50000 } as Record<
  string,
  number
>;
export const addOns = [
  ["Usage rights for ads (whitelisting, Spark Ads)", "+30–50%"],
  ["Category exclusivity", "+20–30%"],
  ["Rush delivery", "+25%"],
];
const roundTo5k = (n: number) => Math.round(n / 5000) * 5000;

// Median views of organic videos posted in the last `days` days, turned into a range.
export function rateRange(
  videos: RecordData[],
  rows: RecordData[],
  platform: string,
  days: number,
  todayDate: string,
) {
  const since = dayAdd(todayDate, -days);
  const views = organicTop(videos, rows, platform, Infinity)
    .top.filter(({ video }) => publishedDate(video, platform) >= since)
    .map(({ row }) => number(row.views)!);
  const typical = median(views);
  const [lo, hi] = cpmBands[platform] ?? [0, 0];
  if (typical === null || !hi) return null;
  const low = Math.max(floors[platform] ?? 0, roundTo5k((typical / 1000) * lo));
  return {
    typical,
    sample: views.length,
    low,
    high: Math.max(low, roundTo5k((typical / 1000) * hi)),
  };
}
