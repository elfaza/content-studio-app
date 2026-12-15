import { describe, expect, it } from "vitest";
import { validate, type RecordData } from "../src/lib/domain";
import { pitchText, rateRange } from "../src/lib/rate-card";
import {
  categoryStats,
  currentRows,
  dealStats,
  isBreakout,
  median,
  monthlyReportCsv,
  organicTop,
  rankExclusion,
  perThousand,
  periodSummary,
  previousRange,
  sponsorComparison,
} from "../src/lib/insights";

const row = (data: Record<string, string>): RecordData => ({
  id: "x",
  version: "v",
  ...data,
});
const videos = [
  row({
    id: "a",
    title: "A",
    category: "Run",
    igDate: "2026-12-02",
    igDuration: "20",
  }),
  row({ id: "b", title: "B", category: "Run", igDate: "2026-12-05" }),
  row({ id: "c", title: "C", category: "Food", igDate: "2026-11-20" }),
];
const snap = (videoId: string, data: Record<string, string>) =>
  row({
    id: "s-" + videoId + data.date,
    videoId,
    platform: "Instagram",
    date: "2026-12-09",
    ...data,
  });
const snapshots = [
  snap("a", {
    views: "1000",
    shares: "5",
    saves: "5",
    avgWatch: "10",
    likes: "10",
    comments: "0",
  }),
  snap("b", {
    views: "3000",
    shares: "30",
    saves: "",
    likes: "20",
    comments: "1",
  }),
  snap("c", {
    views: "100",
    shares: "1",
    saves: "0",
    likes: "1",
    comments: "0",
  }),
];
const rows = currentRows(snapshots);

describe("organic ranking", () => {
  const tagged = [
    row({ id: "a", title: "A" }),
    row({ id: "b", title: "B", notes: "[Instagram BOOSTED — user] x" }),
    row({ id: "c", title: "C", notes: "[TIDAK RELEVAN (TikTok) — user]" }),
    row({ id: "d", title: "D", notes: "[TIDAK RELEVAN — user]" }),
    row({ id: "e", title: "E", notes: "IG Reel; AD-INCLUSIVE totals" }),
  ];
  it("reads the markers per platform", () => {
    expect(rankExclusion(tagged[1], "Instagram")).toBe("boosted");
    expect(rankExclusion(tagged[1], "TikTok")).toBeNull();
    expect(rankExclusion(tagged[2], "TikTok")).toBe("irrelevant");
    expect(rankExclusion(tagged[2], "Instagram")).toBeNull();
    expect(rankExclusion(tagged[3], "Instagram")).toBe("irrelevant");
    expect(rankExclusion(tagged[4], "Instagram")).toBe("ad");
    expect(rankExclusion(tagged[4], "TikTok")).toBeNull();
  });
  it("ranks the rest by views and lists what was left out", () => {
    const rows = ["a", "b", "c", "d", "e"].map((id, i) =>
      snap(id, { views: String((i + 1) * 100) }),
    );
    const { top, excluded } = organicTop(tagged, rows, "Instagram", 10);
    expect(top.map((t) => t.video.id)).toEqual(["c", "a"]);
    expect(excluded.map((e) => e.video.id)).toEqual(["e", "d", "b"]);
    expect(organicTop(tagged, rows, "Instagram", 0).top).toEqual([]);
  });
});

describe("rate card", () => {
  const vids = ["a", "b", "c", "d"].map((id, i) =>
    row({ id, title: id, igDate: "2026-12-0" + (i + 1) }),
  );
  const rows = [1000, 2000, 3000, 9000].map((v, i) =>
    snap(["a", "b", "c", "d"][i], { views: String(v) }),
  );
  it("prices the median of recent organic views and respects the floor", () => {
    const r = rateRange(vids, rows, "Instagram", 60, "2026-12-10")!;
    expect(r).toMatchObject({ typical: 2500, sample: 4, low: 225000, high: 375000 });
    const small = rateRange(vids, [snap("a", { views: "100" })], "Instagram", 60, "2026-12-10")!;
    expect(small.low).toBe(150000);
    expect(rateRange(vids, rows, "TikTok", 60, "2026-12-10")).toBeNull();
    expect(rateRange(vids, rows, "Instagram", 1, "2026-12-30")).toBeNull();
  });
  it("writes a pitch with only measured numbers", () => {
    const ig = rateRange(vids, rows, "Instagram", 60, "2026-12-10")!;
    const text = pitchText({ creator: "Faza", days: 60, ig, tt: null, igFollowers: "320" });
    expect(text).toContain("320 followers, median 2.500 views per video (7.8x jumlah followers)");
    expect(text).toContain("Instagram Reel: Rp 225.000–375.000");
    expect(text).not.toContain("TikTok:");
    expect(text).not.toContain("Paket");
  });
});

describe("insights", () => {
  it("takes the median and ignores unknown values", () => {
    expect(median([5, null, 1, 3])).toBe(3);
    expect(median([4, 2])).toBe(3);
    expect(median([null])).toBeNull();
  });
  it("leaves a per-1000 rate unknown when a part is blank", () => {
    expect(perThousand(snapshots[0], ["shares", "saves"])).toBe(10);
    expect(perThousand(snapshots[1], ["shares", "saves"])).toBeNull();
    expect(isBreakout(snapshots[1], 1000)).toBe(true);
    expect(isBreakout(snapshots[0], 1000)).toBe(false);
  });
  it("compares videos posted in a period with the period before", () => {
    expect(previousRange("2026-12-01", "2026-12-10")).toEqual({
      start: "2026-11-21",
      end: "2026-11-30",
    });
    const now = periodSummary(
      videos,
      rows,
      "Instagram",
      "2026-12-01",
      "2026-12-10",
    );
    expect(now).toMatchObject({
      posted: 2,
      medianViews: 2000,
      medianWatched: 50,
      watchedSample: 1,
      spreadPerThousand: 10,
    });
    expect(
      periodSummary(videos, rows, "TikTok", "2026-12-01", "2026-12-10").posted,
    ).toBe(0);
  });
  it("summarises categories by median", () => {
    expect(categoryStats(rows, videos)[0]).toMatchObject({
      category: "Run",
      sample: 2,
      medianViews: 2000,
    });
  });
  it("works out cost and delivery for a deal without boosted views", () => {
    const deal = row({
      brand: "Brand",
      videoId: "b",
      fee: "250000",
      boostedViews: "500",
      dueDate: "2026-12-05",
      status: "Deal",
    });
    expect(dealStats(deal, rows, "2026-12-10")).toMatchObject({
      views: 2500,
      cpv: 100,
      delivery: "Overdue",
    });
    expect(
      dealStats({ ...deal, deliveredDate: "2026-12-05" }, rows, "2026-12-10")
        .delivery,
    ).toBe("On time");
    expect(
      dealStats({ ...deal, videoId: "" }, rows, "2026-12-10").cpv,
    ).toBeNull();
    expect(sponsorComparison(rows, [deal])[0].paid.medianViews).toBe(3000);
    expect(sponsorComparison(rows, [])).toEqual([]);
    // A pitch that is not agreed yet has no delivery and is not sponsored work.
    const pitch = { ...deal, status: "In review" };
    expect(dealStats(pitch, rows, "2026-12-10").delivery).toBe("");
    expect(sponsorComparison(rows, [pitch])).toEqual([]);
  });
  it("builds a monthly report with safe cells", () => {
    const csv = monthlyReportCsv(
      "2026-12",
      videos,
      snapshots,
      [
        row({
          brand: "=X()",
          dueDate: "2026-12-20",
          status: "Deal",
          fee: "1",
        }),
      ],
      "2026-12-10",
    );
    expect(csv).toContain("Instagram,2026-12,2,2000,50,10");
    expect(csv).toContain("Instagram,2026-11,1,100,,10");
    expect(csv).toContain("'=X()");
  });
  it("validates a deal and keeps skip rate on a snapshot", () => {
    expect(() => validate("deals", { brand: "" })).toThrow();
    expect(validate("deals", { brand: "B", fee: "10" }).status).toBe(
      "Pitching",
    );
    expect(
      validate("snapshots", {
        videoId: "a",
        date: "2026-12-09",
        platform: "Instagram",
        skipRate: "42.5",
      }).skipRate,
    ).toBe("42.5");
    expect(() =>
      validate("snapshots", {
        videoId: "a",
        date: "2026-12-09",
        platform: "Instagram",
        skipRate: "101",
      }),
    ).toThrow();
  });
});
