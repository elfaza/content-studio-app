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

// Display-only fallback. Never copy an older metric into a new observation.
export function watchObservation(
  snapshot: RecordData | undefined,
  snapshots: RecordData[],
) {
  if (!snapshot) return undefined;
  if (number(snapshot.avgWatch) !== null) return snapshot;
  return snapshots
    .filter(
      (s) =>
        s.videoId === snapshot.videoId &&
        s.platform === snapshot.platform &&
        s.date <= snapshot.date &&
        number(s.avgWatch) !== null,
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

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
// What each platform is expected to report, and what its sync can fill.
// Keep `auto` in step with the metrics saved by the Instagram/TikTok sync.
const coverage: Record<string, { expected: MetricKey[]; auto: MetricKey[] }> = {
  Instagram: {
    expected: allMetrics,
    auto: ["views", "likes", "comments", "shares", "reposts", "saves", "avgWatch"],
  },
  TikTok: {
    expected: allMetrics,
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
  const watch = watchObservation(snapshot, snapshots);
  return entry.expected
    .filter((k) =>
      k === "avgWatch"
        ? number(watch?.avgWatch) === null
        : number(snapshot?.[k]) === null,
    )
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
      (video[platformPrefix(p) + "Url"] || observations.some((s) => s.platform === p)),
  );
}
export function needsCompleting(
  video: RecordData,
  snapshots: RecordData[],
  filter: string,
) {
  const observations = latest(snapshots.filter((s) => s.videoId === video.id));
  return shownPlatforms(video, observations, filter).some(
    (p) =>
      publishedDuration(video, p) === null ||
      missingMetrics(
        p,
        observations.find((s) => s.platform === p),
        snapshots,
      ).length > 0,
  );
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
  return {
    observed: latest(rows),
    points: dates.map((date) => ({
      date,
      views: sum(
        latest(rows.filter((s) => s.date === date)).map((s) => number(s.views)),
      ),
    })),
  };
}
