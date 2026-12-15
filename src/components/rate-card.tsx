"use client";
import { useState } from "react";
import { today, type RecordData } from "@/lib/domain";
import { currentRows } from "@/lib/insights";
import { addOns, cpmBands, floors, rateRange } from "@/lib/rate-card";

const plain = (n: number) => new Intl.NumberFormat("id-ID").format(n);
const rupiah = (n: number) => "Rp " + plain(n);
const span = (low: number, high: number) => `Rp ${plain(low)}–${plain(high)}`;
const count = (n: number) => new Intl.NumberFormat("en").format(n);
const windows = [
  [30, "Last 30 days"],
  [60, "Last 60 days"],
  [90, "Last 90 days"],
  [365, "Last year"],
] as const;

export function RateCard({
  videos,
  snapshots,
  followers,
}: {
  videos: RecordData[];
  snapshots: RecordData[];
  followers: Record<string, string | undefined>;
}) {
  const [days, setDays] = useState(60);
  const [copied, setCopied] = useState(false);
  const rows = currentRows(snapshots);
  const range = (platform: string) =>
    rateRange(videos, rows, platform, days, today());
  const ig = range("Instagram");
  const tt = range("TikTok");
  const bundle = ig && tt && { low: ig.low + tt.low, high: ig.high + tt.low };
  const lines = [
    "Rate card (per sponsored video)",
    ig && `Instagram Reel: ${span(ig.low, ig.high)}`,
    tt && `TikTok: ${span(tt.low, tt.high)}`,
    bundle &&
      `Instagram + TikTok bundle: ${span(bundle.low, bundle.high)}`,
    ...addOns.map(([name, extra]) => `${name}: ${extra}`),
  ].filter(Boolean);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const cards = [
    ["Instagram", "Instagram Reel", ig, followers.igFollowers],
    ["TikTok", "TikTok video", tt, followers.tiktokFollowers],
  ] as const;
  return (
    <section className="rate-card" aria-label="Rate card">
      <div className="section-top">
        <label className="field">
          <span>Views counted from</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {windows.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button outline"
          onClick={copy}
          disabled={!ig && !tt}
        >
          {copied ? "Copied" : "Copy rate card"}
        </button>
      </div>
      <div className="rate-grid">
        {cards.map(([platform, label, r, followerCount]) => (
          <section className="stat-card" key={platform}>
            <div className="stat-label">
              <span>{label}</span>
            </div>
            <strong className="stat-value">
              {r ? span(r.low, r.high) : "—"}
            </strong>
            <p>
              {r
                ? `Typical ${count(r.typical)} views · ${r.sample} organic ${r.sample === 1 ? "video" : "videos"}${r.sample < 3 ? " · too few to trust, widen the period" : ""}`
                : `No organic ${platform} videos with views in this period`}
            </p>
            <p>
              {followerCount
                ? `${count(Number(followerCount))} followers`
                : "Followers not set"}{" "}
              · from {rupiah(floors[platform])}
            </p>
          </section>
        ))}
        <section className="stat-card">
          <div className="stat-label">
            <span>Instagram + TikTok bundle</span>
          </div>
          <strong className="stat-value">
            {bundle ? span(bundle.low, bundle.high) : "—"}
          </strong>
          <p>Instagram rate plus TikTok at its lowest rate</p>
        </section>
      </div>
      <div className="table-scroll panel">
        <table>
          <thead>
            <tr>
              <th>Add-on</th>
              <th>On top of the base rate</th>
            </tr>
          </thead>
          <tbody>
            {addOns.map(([name, extra]) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{extra}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Worked out from the median views of organic videos posted in the chosen
        period (boosted, ad-inclusive and off-topic videos are left out), at{" "}
        {rupiah(cpmBands.Instagram[0])}–{rupiah(cpmBands.Instagram[1])} per
        1,000 views on Instagram and {rupiah(cpmBands.TikTok[0])}–
        {rupiah(cpmBands.TikTok[1])} on TikTok, rounded to Rp 5.000. These rates
        are planning numbers from public benchmarks, not paid deals, so use them
        as a starting point to negotiate from.
      </p>
    </section>
  );
}
