import { describe, expect, it } from "vitest";
import type { RecordData } from "../src/lib/domain";
import {
  manualMetrics,
  missingMetrics,
  missingFields,
  carried,
} from "../src/lib/performance";

const snap = (data: Record<string, string>): RecordData => ({
  id: "s",
  version: "v",
  videoId: "v1",
  title: "Story",
  platform: "Instagram",
  date: "2026-12-09",
  ...data,
});
const full = {
  views: "10",
  likes: "1",
  comments: "0",
  shares: "1",
  reposts: "0",
  saves: "1",
  avgWatch: "5",
  watchedFull: "20",
};
const keys = (platform: string, s?: RecordData, all: RecordData[] = []) =>
  missingMetrics(platform, s, all).map((m) => m.key);

describe("metric coverage", () => {
  it("treats a recorded zero as present and blank as missing", () => {
    expect(keys("Instagram", snap(full))).toEqual([]);
    expect(keys("Instagram", snap({ ...full, saves: "" }))).toEqual(["saves"]);
  });
  it("marks everything missing when there is no observation", () => {
    expect(keys("TikTok", undefined)).toHaveLength(7);
    expect(keys("TikTok", undefined)).not.toContain("reposts");
    expect(keys("Instagram", undefined)).not.toContain("watchedFull");
    expect(keys("YouTube", undefined)).toEqual([
      "views",
      "likes",
      "comments",
      "shares",
      "avgWatch",
      "watchedFull",
    ]);
  });
  it("flags which missing metrics a sync could fill", () => {
    const m = missingMetrics("TikTok", snap({ views: "1" }), []);
    expect(m.find((x) => x.key === "likes")?.auto).toBe(true);
    expect(m.find((x) => x.key === "saves")?.auto).toBe(false);
  });
  it("uses an earlier watch reading for display only", () => {
    const old = snap({ id: "o", date: "2026-12-01", avgWatch: "7" });
    const now = snap({ ...full, avgWatch: "" });
    expect(keys("Instagram", now, [old, now])).toEqual([]);
    expect(keys("Instagram", now, [now])).toEqual(["avgWatch"]);
  });
  it("lists the manual-only metrics per platform", () => {
    expect(manualMetrics("Instagram")).toEqual([]);
    expect(manualMetrics("TikTok")).toEqual([
      "saves",
      "avgWatch",
      "watchedFull",
    ]);
    expect(manualMetrics("YouTube")).toHaveLength(6);
  });
  it("carries every earlier value forward without changing the history", () => {
    const old = snap({ ...full, id: "o", date: "2026-12-01" });
    const now = snap({
      ...full,
      views: "",
      saves: "",
      watchedFull: "",
    });
    expect(keys("Instagram", now, [old, now])).toEqual([]);
    expect(carried(now, [old, now]).views).toBe("10");
    expect(now.views).toBe("");
    // A later observation is never used to fill an earlier one.
    expect(carried({ ...old, views: "" }, [snap(full)]).views).toBe("");
  });
  it("missingFields follows the shown platforms and duration", () => {
    const video: RecordData = {
      id: "v1",
      version: "1",
      title: "Story",
      igUrl: "https://instagram.com/p/a/",
      igDuration: "30",
    };
    const fields = (v: RecordData, s: RecordData, filter = "All platforms") => [
      ...missingFields(v, [s], filter),
    ];
    expect(fields(video, snap(full))).toEqual([]);
    expect(fields(video, snap({ ...full, saves: "" }))).toEqual(["saves"]);
    expect(fields({ ...video, igDuration: "" }, snap(full))).toEqual([
      "duration",
    ]);
    // TikTok has no link or observation, so it is not shown and not counted.
    expect(fields(video, snap(full), "TikTok")).toEqual([]);
  });
});

import { observationsCsv } from "../src/lib/performance";
describe("observationsCsv", () => {
  it("keeps blanks blank, escapes quotes and neutralises formulas", () => {
    const csv = observationsCsv(
      [
        {
          id: "1",
          version: "1",
          date: "2026-12-01",
          platform: "Instagram",
          videoId: "V1",
          views: "0",
          likes: "",
        },
      ],
      () => '=SUM(1,2) "x"',
    );
    const [head, row] = csv.split("\r\n");
    expect(head.startsWith("date,platform,title")).toBe(true);
    expect(row).toBe(`2026-12-01,Instagram,"'=SUM(1,2) ""x""",V1,0,,,,,,,`);
  });
});

import { weekdayViews } from "../src/lib/performance";
describe("weekdayViews", () => {
  it("averages views by publish weekday and skips blank views", () => {
    const videos = [
      { id: "a", version: "1", igDate: "2026-12-07" },
      { id: "b", version: "1", igDate: "2026-12-14" },
      { id: "c", version: "1", igDate: "2026-12-08" },
    ];
    const observed = [
      { id: "1", version: "1", videoId: "a", views: "100" },
      { id: "2", version: "1", videoId: "b", views: "300" },
      { id: "3", version: "1", videoId: "c", views: "" },
    ];
    expect(weekdayViews(observed, videos, "Instagram")).toEqual([
      { day: "Mon", count: 2, mean: 200 },
    ]);
  });
});
