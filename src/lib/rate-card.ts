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

type Range = NonNullable<ReturnType<typeof rateRange>>;
const idr = (n: number) => new Intl.NumberFormat("id-ID").format(n);
const span = (r: { low: number; high: number }) =>
  `Rp ${idr(r.low)}–${idr(r.high)}`;

// A ready-to-send pitch in Indonesian. Only measured numbers go in; the audience
// line is the brand guideline's target, not measured analytics.
export function pitchText(input: {
  creator: string;
  days: number;
  ig: Range | null;
  tt: Range | null;
  igFollowers?: string;
  ttFollowers?: string;
}) {
  const { ig, tt } = input;
  const name = input.creator || "[Nama]";
  const stat = (label: string, r: Range | null, followers?: string) => {
    if (!r) return null;
    const f = Number(followers);
    const ratio = f > 0 ? r.typical / f : 0;
    return (
      `- ${label}: ${f > 0 ? `${idr(f)} followers, ` : ""}median ${idr(r.typical)} views per video` +
      (ratio >= 1 ? ` (${Math.round(ratio * 10) / 10}x jumlah followers)` : "")
    );
  };
  const lines: (string | null | false)[] = [
    "Halo [Nama Brand],",
    "",
    `Saya ${name}, software engineer yang berbagi keseharian kerja kantoran, running, dan cycling di Instagram dan TikTok. Konten saya ditujukan untuk pekerja kantoran Indonesia usia 20–35.`,
    "",
    `Angka terbaru (video organik tanpa boost, ${input.days} hari terakhir):`,
    stat("Instagram", ig, input.igFollowers),
    stat("TikTok", tt, input.ttFollowers),
    "",
    "Tarif per video:",
    ig && `- Instagram Reel: ${span(ig)}`,
    tt && `- TikTok: ${span(tt)}`,
    ig &&
      tt &&
      `- Paket Instagram + TikTok: ${span({ low: ig.low + tt.low, high: ig.high + tt.low })}`,
    ...addOns.map(([label, extra]) => `- ${label}: ${extra}`),
    "",
    "Formatnya dokumenter keseharian yang natural, bukan iklan kaku, jadi produk tampil dalam situasi nyata.",
    "",
    "Kalau cocok, kirim brief dan target campaign-nya. Saya balas dengan konsep dan jadwal.",
    "",
    "Terima kasih,",
    name,
  ];
  return lines.filter((l): l is string => typeof l === "string").join("\n");
}
