import { describe, expect, it } from "vitest";
import type { RecordData } from "../src/lib/domain";
import {
  manualMetrics,
  missingMetrics,
  needsCompleting,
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
    expect(keys("TikTok", undefined)).toHaveLength(8);
    expect(keys("YouTube", undefined)).toEqual([
      "views", "likes", "comments", "shares", "avgWatch", "watchedFull",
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
    expect(manualMetrics("Instagram")).toEqual(["watchedFull"]);
    expect(manualMetrics("YouTube")).toHaveLength(6);
  });
  it("needsCompleting follows the shown platforms and duration", () => {
    const video: RecordData = {
      id: "v1", version: "1", title: "Story", igUrl: "https://instagram.com/p/a/", igDuration: "30",
    };
    expect(needsCompleting(video, [snap(full)], "All platforms")).toBe(false);
    expect(needsCompleting(video, [snap({ ...full, saves: "" })], "All platforms")).toBe(true);
    expect(needsCompleting({ ...video, igDuration: "" }, [snap(full)], "All platforms")).toBe(true);
    // TikTok has no link or observation, so it is not shown and not counted.
    expect(needsCompleting(video, [snap(full)], "TikTok")).toBe(false);
  });
});
