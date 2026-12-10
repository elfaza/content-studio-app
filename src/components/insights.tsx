"use client";
import { useState } from "react";
import { today, type RecordData } from "@/lib/domain";
import {
  currentRows,
  monthlyReportCsv,
  periodSummary,
  previousRange,
} from "@/lib/insights";

const format = (value: number | null, suffix = "") =>
  value === null
    ? "—"
    : new Intl.NumberFormat("en", {
        maximumFractionDigits: 1,
        notation: value >= 10000 ? "compact" : "standard",
      }).format(value) + suffix;

function change(now: number | null, before: number | null) {
  if (now === null || before === null) return "No earlier period to compare";
  if (!before) return "Earlier period was 0";
  const percent = Math.round(((now - before) / before) * 100);
  return percent === 0
    ? "Same as the period before"
    : `${percent > 0 ? "▲" : "▼"} ${Math.abs(percent)}% vs the period before`;
}

export function PeriodCards({
  videos,
  snapshots,
  platform,
  start,
  end,
}: {
  videos: RecordData[];
  snapshots: RecordData[];
  platform: string;
  start: string;
  end: string;
}) {
  const rows = currentRows(snapshots);
  const now = periodSummary(videos, rows, platform, start, end);
  const range = previousRange(start, end);
  const before = range
    ? periodSummary(videos, rows, platform, range.start, range.end)
    : null;
  const cards = [
    {
      label: "Videos posted",
      value: format(now.posted),
      sample: `${platform} posts dated in this range`,
      trend: change(now.posted, before?.posted ?? null),
    },
    {
      label: "Median views per new video",
      value: format(now.medianViews),
      sample: `${now.viewsSample} of ${now.posted} with views`,
      trend: change(now.medianViews, before?.medianViews ?? null),
    },
    {
      label: "Median avg. watched",
      value: format(now.medianWatched, "%"),
      sample: `${now.watchedSample} of ${now.posted} with watch time and duration`,
      trend: change(now.medianWatched, before?.medianWatched ?? null),
    },
    {
      label: "Shares + saves per 1,000 views",
      value: format(now.spreadPerThousand),
      sample: `Median of ${now.spreadSample} with both recorded`,
      trend: change(now.spreadPerThousand, before?.spreadPerThousand ?? null),
    },
  ];
  return (
    <section aria-label="New videos in this period">
      <div className="stats-grid">
        {cards.map((card) => (
          <section className="stat-card" key={card.label}>
            <div className="stat-label">
              <span>{card.label}</span>
            </div>
            <strong className="stat-value">{card.value}</strong>
            <p>{card.trend}</p>
            <p>{card.sample}</p>
          </section>
        ))}
      </div>
      <p className="muted small">
        Videos posted in the selected range, using their last recorded numbers.
        Older videos have had longer to collect views.
      </p>
    </section>
  );
}

export function MonthlyReport({
  videos,
  snapshots,
  deals,
}: {
  videos: RecordData[];
  snapshots: RecordData[];
  deals: RecordData[];
}) {
  const [month, setMonth] = useState(() => today().slice(0, 7));
  return (
    <div className="button-group report-export">
      <label className="field">
        <span>Report month</span>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </label>
      <button
        type="button"
        className="button outline"
        disabled={!/^\d{4}-\d{2}$/.test(month)}
        onClick={() => {
          const url = URL.createObjectURL(
            new Blob(
              [
                "﻿" +
                  monthlyReportCsv(month, videos, snapshots, deals, today()),
              ],
              { type: "text/csv;charset=utf-8" },
            ),
          );
          const a = document.createElement("a");
          a.href = url;
          a.download = `monthly-report-${month}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        Export monthly report
      </button>
    </div>
  );
}
