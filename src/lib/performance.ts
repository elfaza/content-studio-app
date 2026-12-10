import {
  latest,
  number,
  platformPrefix,
  platforms,
  rate,
  sum,
  type Platform,
  type RecordData,
} from "./domain";

export function publishedDate(video: RecordData, platform: string) {
  const dates = (
    platform === "All platforms"
      ? ["Instagram", "TikTok", "YouTube"]
      : [platform]
  )
    .map((p) => video[platformPrefix(p) + "Date"] ?? "")
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
  return dates.sort().at(-1) ?? "";
}

// A missing per-platform duration stays unknown; legacy duration is not evidence
// that all uploaded versions have the same length.
export function publishedDuration(
  video: Partial<RecordData> | undefined,
  platform: string,
) {
  return number(video?.[platformPrefix(platform) + "Duration"]);
}

export function averageWatchedPercent(
  snapshot: RecordData,
  video?: Partial<RecordData>,
) {
  return rate(
    number(snapshot.avgWatch),
    publishedDuration(video, snapshot.platform),
  );
}

// Observations are history: a blank in a newer one means "not recorded again",
// so summaries show the last recorded value. Display only; never written back.
export function lastKnown(
  snapshot: RecordData | undefined,
  snapshots: RecordData[],
  key: string,
) {
  if (!snapshot) return undefined;
  if (number(snapshot[key]) !== null) return snapshot;
  return snapshots
    .filter(
      (s) =>
        s.videoId === snapshot.videoId &&
        s.platform === snapshot.platform &&
        s.date <= snapshot.date &&
        number(s[key]) !== null,
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

export const watchObservation = (
  snapshot: RecordData | undefined,
  snapshots: RecordData[],
) => lastKnown(snapshot, snapshots, "avgWatch");

export type MetricKey =
  | "views"
  | "likes"
  | "comments"
  | "shares"
  | "reposts"
  | "saves"
  | "avgWatch"
  | "watchedFull";
export const metricLabels: Record<MetricKey, string> = {
  views: "Views",
  likes: "Likes",
  comments: "Comments",
  shares: "Shares",
  reposts: "Reposts",
  saves: "Saves",
  avgWatch: "Avg. watch",
  watchedFull: "Watched full",
};
const allMetrics = Object.keys(metricLabels) as MetricKey[];
// A copy of one observation with its blank metrics filled from earlier history.
export function carried(
  snapshot: RecordData,
  snapshots: RecordData[],
): RecordData {
  const filled = { ...snapshot };
  for (const key of allMetrics) {
    const source = lastKnown(snapshot, snapshots, key);
    if (source) filled[key] = source[key];
  }
  return filled;
}
// What each platform is expected to report, and what its sync can fill.
// Keep `auto` in step with the metrics saved by the Instagram/TikTok sync.
const coverage: Record<string, { expected: MetricKey[]; auto: MetricKey[] }> = {
  Instagram: {
    // Instagram Insights reports no watched-full percentage.
    expected: allMetrics.filter((k) => k !== "watchedFull"),
    auto: [
      "views",
      "likes",
      "comments",
      "shares",
      "reposts",
      "saves",
      "avgWatch",
    ],
  },
  TikTok: {
    // TikTok analytics reports no repost count.
    expected: allMetrics.filter((k) => k !== "reposts"),
    auto: ["views", "likes", "comments", "shares"],
  },
  YouTube: {
    expected: allMetrics.filter((k) => k !== "reposts" && k !== "saves"),
    auto: [],
  },
};
export const manualMetrics = (platform: string) =>
  (coverage[platform]?.expected ?? []).filter(
    (k) => !coverage[platform].auto.includes(k),
  );
// Missing means blank; a recorded zero counts as present.
export function missingMetrics(
  platform: string,
  snapshot: RecordData | undefined,
  snapshots: RecordData[],
) {
  const entry = coverage[platform];
  if (!entry) return [];
  return entry.expected
    .filter((k) => !lastKnown(snapshot, snapshots, k))
    .map((key) => ({ key, auto: entry.auto.includes(key) }));
}

// Platforms a Published card shows for this filter: linked or already observed.
export function shownPlatforms(
  video: RecordData,
  observations: RecordData[],
  filter: string,
) {
  return platforms.filter(
    (p) =>
      (filter === "All platforms" || filter === p) &&
      (video[platformPrefix(p) + "Url"] ||
        observations.some((s) => s.platform === p)),
  );
}
// Every blank field on any shown platform of one video.
export function missingFields(
  video: RecordData,
  snapshots: RecordData[],
  filter: string,
) {
  const observations = latest(snapshots.filter((s) => s.videoId === video.id));
  const fields = new Set<MetricKey | "duration">();
  for (const p of shownPlatforms(video, observations, filter)) {
    if (publishedDuration(video, p) === null) fields.add("duration");
    for (const m of missingMetrics(
      p,
      observations.find((s) => s.platform === p),
      snapshots,
    ))
      fields.add(m.key);
  }
  return fields;
}

export function platformPerformance(
  snapshots: RecordData[],
  platform: Platform,
  start: string,
  end: string,
) {
  const rows = snapshots.filter(
    (s) =>
      s.platform === platform && (!start || s.date >= start) && s.date <= end,
  );
  const dates = [...new Set(rows.map((s) => s.date))].sort();
  const observed = latest(rows).map((s) => carried(s, snapshots));
  const videos = new Set(observed.map((s) => s.videoId));
  const history = snapshots.filter(
    (s) => s.platform === platform && videos.has(s.videoId),
  );
  return {
    observed,
    // Each point is every shown video's last known views on that date, not only
    // the videos recorded that day, so the line ends at the headline total.
    points: dates.map((date) => ({
      date,
      views: sum(
        latest(history.filter((s) => s.date <= date)).map((s) =>
          number(carried(s, history).views),
        ),
      ),
    })),
  };
}

const csvColumns = [
  "date",
  "platform",
  "title",
  "videoId",
  "views",
  "likes",
  "comments",
  "shares",
  "reposts",
  "saves",
  "avgWatch",
  "watchedFull",
] as const;
// Blank stays blank (unknown, not 0). Text starting with = + - @ is prefixed so spreadsheets do not run it as a formula.
export const csvCell = (value: string, text: boolean) => {
  const v = text && /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
  return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
};
export function observationsCsv(
  rows: RecordData[],
  titleOf: (row: RecordData) => string,
) {
  const text = new Set(["platform", "title", "videoId"]);
  return [
    csvColumns.join(","),
    ...rows.map((row) =>
      csvColumns
        .map((c) =>
          csvCell(c === "title" ? titleOf(row) : (row[c] ?? ""), text.has(c)),
        )
        .join(","),
    ),
  ].join("\r\n");
}

// Mean latest views by the weekday a video was published on one platform. Blank views are skipped, not counted as 0.
export function weekdayViews(
  observed: RecordData[],
  videos: RecordData[],
  platform: string,
) {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const buckets = names.map(() => ({ total: 0, count: 0 }));
  for (const s of observed) {
    const views = number(s.views);
    const video = videos.find((v) => v.id === s.videoId);
    const date = video ? publishedDate(video, platform) : "";
    if (views === null || !date) continue;
    const day = new Date(date + "T12:00:00Z").getUTCDay();
    buckets[day].total += views;
    buckets[day].count += 1;
  }
  return names
    .map((day, i) => ({
      day,
      count: buckets[i].count,
      mean: buckets[i].count ? buckets[i].total / buckets[i].count : null,
    }))
    .filter((row) => row.count > 0);
}
