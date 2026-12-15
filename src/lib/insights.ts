// Derived numbers for Analytics, the monthly report and brand deals.
// Nothing here is stored; a blank stays unknown and is never counted as 0.
import {
  committedDealStatuses,
  dayAdd,
  engagement,
  latest,
  number,
  platforms,
  sum,
  type RecordData,
} from "./domain";
import {
  averageWatchedPercent,
  carried,
  csvCell,
  publishedDate,
} from "./performance";

const known = (values: (number | null)[]) =>
  values.filter((v): v is number => v !== null);

export function median(values: (number | null)[]) {
  const sorted = known(values).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

// Sum of the given metrics per 1,000 views; unknown unless every one is recorded.
export function perThousand(row: RecordData, keys: string[]) {
  const views = number(row.views);
  const parts = keys.map((k) => number(row[k]));
  if (!views || parts.some((p) => p === null)) return null;
  return (sum(parts)! / views) * 1000;
}

export const isBreakout = (row: RecordData, typicalViews: number | null) =>
  typicalViews !== null &&
  typicalViews > 0 &&
  (number(row.views) ?? 0) >= typicalViews * 3;

// The same number of days, ending the day before `start`.
export function previousRange(start: string, end: string) {
  if (!start || !end || start > end) return null;
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1;
  return { start: dayAdd(start, -days), end: dayAdd(start, -1) };
}

// One row per video and platform: the newest observation with history filled in.
export const currentRows = (snapshots: RecordData[]) =>
  latest(snapshots).map((s) => carried(s, snapshots));

export type RankExclusion = "boosted" | "ad" | "irrelevant";
// Why a video is left out of an organic ranking on one platform, read from the
// markers written in its Notes: "[TikTok BOOSTED …]", "[Instagram BOOSTED …]",
// "[TIDAK RELEVAN …]" (add "(TikTok)" to limit it) and legacy "AD-INCLUSIVE".
export function rankExclusion(
  video: RecordData,
  platform: string,
): RankExclusion | null {
  const notes = video.notes ?? "";
  const named = (name: string) =>
    (name.toLowerCase() === "ig" ? "Instagram" : name).toLowerCase() ===
    platform.toLowerCase();
  for (const m of notes.matchAll(/\[\s*(instagram|ig|tiktok)\s+boost/gi))
    if (named(m[1])) return "boosted";
  if (/\[\s*boosted/i.test(notes)) return "boosted";
  for (const m of notes.matchAll(
    /\[\s*tidak relevan(?:\s*\((instagram|ig|tiktok)\))?/gi,
  ))
    if (!m[1] || named(m[1])) return "irrelevant";
  if (platform === "Instagram" && /ad-inclusive/i.test(notes)) return "ad";
  return null;
}

// The strongest videos on one platform without boosted, ad or off-topic ones.
export function organicTop(
  videos: RecordData[],
  rows: RecordData[],
  platform: string,
  limit = 10,
) {
  const byId = new Map(videos.map((v) => [v.id, v]));
  const top: { video: RecordData; row: RecordData }[] = [];
  const excluded: {
    video: RecordData;
    row: RecordData;
    reason: RankExclusion;
  }[] = [];
  for (const row of rows) {
    const video = byId.get(row.videoId);
    if (!video || row.platform !== platform || number(row.views) === null)
      continue;
    const reason = rankExclusion(video, platform);
    if (reason) excluded.push({ video, row, reason });
    else top.push({ video, row });
  }
  const byViews = (a: { row: RecordData }, b: { row: RecordData }) =>
    number(b.row.views)! - number(a.row.views)!;
  return {
    top: top.sort(byViews).slice(0, limit),
    excluded: excluded.sort(byViews),
  };
}

export function periodSummary(
  videos: RecordData[],
  rows: RecordData[],
  platform: string,
  start: string,
  end: string,
) {
  const posted = videos.filter((v) => {
    const date = publishedDate(v, platform);
    return !!date && (!start || date >= start) && date <= end;
  });
  const measured = posted.flatMap((video) => {
    const row = rows.find(
      (s) => s.videoId === video.id && s.platform === platform,
    );
    return row ? [{ video, row }] : [];
  });
  const views = known(measured.map((m) => number(m.row.views)));
  const watched = known(
    measured.map((m) => averageWatchedPercent(m.row, m.video)),
  );
  const spread = known(
    measured.map((m) => perThousand(m.row, ["shares", "saves"])),
  );
  return {
    posted: posted.length,
    medianViews: median(views),
    viewsSample: views.length,
    medianWatched: median(watched),
    watchedSample: watched.length,
    spreadPerThousand: median(spread),
    spreadSample: spread.length,
  };
}

export function categoryStats(rows: RecordData[], videos: RecordData[]) {
  const byId = new Map(videos.map((v) => [v.id, v]));
  const groups = new Map<string, RecordData[]>();
  for (const row of rows) {
    const category = byId.get(row.videoId)?.category;
    if (!category) continue;
    groups.set(category, [...(groups.get(category) ?? []), row]);
  }
  return [...groups]
    .map(([category, group]) => {
      const rates = known(group.map(engagement));
      return {
        category,
        sample: known(group.map((s) => number(s.views))).length,
        medianViews: median(group.map((s) => number(s.views))),
        medianShares: median(group.map((s) => perThousand(s, ["shares"]))),
        engagement: rates.length ? sum(rates)! / rates.length : null,
      };
    })
    .sort((a, b) => (b.medianViews ?? -1) - (a.medianViews ?? -1));
}

export function dealStats(
  deal: RecordData,
  rows: RecordData[],
  todayDate: string,
) {
  const linked = deal.videoId
    ? rows.filter((s) => s.videoId === deal.videoId)
    : [];
  const fee = number(deal.fee);
  const total = sum(linked.map((s) => number(s.views)));
  const views =
    total === null
      ? null
      : Math.max(0, total - (number(deal.boostedViews) ?? 0));
  const engagements = sum(
    linked.flatMap((s) =>
      ["likes", "comments", "shares", "saves"].map((k) => number(s[k])),
    ),
  );
  // Only agreed work has a delivery to track; a pitch or a lost deal has none.
  const delivery =
    !deal.dueDate || !committedDealStatuses.includes(deal.status)
      ? ""
      : deal.deliveredDate
        ? deal.deliveredDate <= deal.dueDate
          ? "On time"
          : "Delivered late"
        : deal.dueDate < todayDate
          ? "Overdue"
          : "Not due yet";
  return {
    views,
    engagements,
    cpv: fee !== null && views ? fee / views : null,
    cpe: fee !== null && engagements ? fee / engagements : null,
    delivery,
  };
}

export function sponsorComparison(rows: RecordData[], deals: RecordData[]) {
  const sponsored = new Set(
    deals
      .filter((d) => committedDealStatuses.includes(d.status))
      .map((d) => d.videoId),
  );
  return platforms.flatMap((platform) => {
    const group = (paid: boolean) => {
      const set = rows.filter(
        (s) => s.platform === platform && sponsored.has(s.videoId) === paid,
      );
      return {
        sample: known(set.map((s) => number(s.views))).length,
        medianViews: median(set.map((s) => number(s.views))),
        medianEngagement: median(set.map(engagement)),
      };
    };
    const paid = group(true);
    return paid.sample ? [{ platform, paid, organic: group(false) }] : [];
  });
}

const round = (n: number | null) =>
  n === null ? "" : String(Math.round(n * 100) / 100);

// month is YYYY-MM.
export function monthlyReportCsv(
  month: string,
  videos: RecordData[],
  snapshots: RecordData[],
  deals: RecordData[],
  todayDate: string,
) {
  const start = month + "-01";
  const next = new Date(start + "T00:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  const end = dayAdd(next.toISOString().slice(0, 10), -1);
  const before = new Date(start + "T00:00:00Z");
  before.setUTCMonth(before.getUTCMonth() - 1);
  const previousStart = before.toISOString().slice(0, 10);
  const previousEnd = dayAdd(start, -1);
  const rows = currentRows(snapshots);
  const lines: string[][] = [
    ["Monthly report", month],
    ["Figures are the last recorded values on", todayDate],
    [],
    [
      "Platform",
      "Month",
      "Videos posted",
      "Median views",
      "Median avg watched %",
      "Median shares+saves per 1000 views",
    ],
  ];
  for (const platform of platforms)
    for (const [label, from, to] of [
      [month, start, end],
      [previousStart.slice(0, 7), previousStart, previousEnd],
    ]) {
      const s = periodSummary(videos, rows, platform, from, to);
      lines.push([
        platform,
        label,
        String(s.posted),
        round(s.medianViews),
        round(s.medianWatched),
        round(s.spreadPerThousand),
      ]);
    }
  lines.push([], ["Top videos posted this month"]);
  lines.push(["Platform", "Title", "Views", "Likes", "Shares", "Saves"]);
  for (const platform of platforms) {
    const ids = new Set(
      videos
        .filter((v) => {
          const date = publishedDate(v, platform);
          return date >= start && date <= end;
        })
        .map((v) => v.id),
    );
    rows
      .filter((s) => s.platform === platform && ids.has(s.videoId))
      .sort((a, b) => (number(b.views) ?? -1) - (number(a.views) ?? -1))
      .slice(0, 5)
      .forEach((s) =>
        lines.push([
          platform,
          videos.find((v) => v.id === s.videoId)?.title ?? s.title,
          s.views ?? "",
          s.likes ?? "",
          s.shares ?? "",
          s.saves ?? "",
        ]),
      );
  }
  const due = deals.filter((d) => (d.dueDate ?? "").startsWith(month));
  if (due.length) {
    lines.push([], ["Brand deals due this month"]);
    lines.push([
      "Brand",
      "Status",
      "Fee",
      "Views",
      "Cost per view",
      "Delivery",
    ]);
    for (const deal of due) {
      const s = dealStats(deal, rows, todayDate);
      lines.push([
        deal.brand,
        deal.status,
        deal.fee ?? "",
        s.views === null ? "" : String(s.views),
        round(s.cpv),
        s.delivery,
      ]);
    }
  }
  return lines
    .map((line) => line.map((cell) => csvCell(cell, true)).join(","))
    .join("\r\n");
}
