"use client";
import { useState } from "react";
import { engagement, number, today, type RecordData } from "@/lib/domain";
import {
  currentRows,
  monthlyReportCsv,
  organicTop,
  periodSummary,
  previousRange,
} from "@/lib/insights";
import { csvCell, publishedDate } from "@/lib/performance";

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

const topColumns = [
  ["views", "Views"],
  ["likes", "Likes"],
  ["comments", "Comments"],
  ["shares", "Shares"],
  ["saves", "Saves"],
  ["reposts", "Reposts"],
  ["avgWatch", "Avg. watch (s)"],
  ["watchedFull", "Watched full (%)"],
] as const;
const reasonLabel = {
  boosted: "Boosted",
  ad: "Includes ads",
  irrelevant: "Off-topic",
};

export function TopOrganic({
  videos,
  snapshots,
  platform,
  onOpen,
}: {
  videos: RecordData[];
  snapshots: RecordData[];
  platform: string;
  onOpen?: (video: RecordData) => void;
}) {
  const { top, excluded } = organicTop(
    videos,
    currentRows(snapshots),
    platform,
  );
  // A column with no recorded value on this platform is left out, not shown as 0.
  const columns = topColumns.filter(([key]) =>
    top.some(({ row }) => number(row[key]) !== null),
  );
  const rate = (row: RecordData) => engagement(row);
  const csv = () => {
    const lines = [
      [
        "Rank",
        "Title",
        "Posted",
        ...columns.map(([, label]) => label),
        "Engagement %",
      ],
      ...top.map(({ video, row }, i) => [
        String(i + 1),
        video.title,
        publishedDate(video, platform),
        ...columns.map(([key]) => row[key] ?? ""),
        rate(row) === null ? "" : String(Math.round(rate(row)! * 100) / 100),
      ]),
    ].map((line, i) =>
      line.map((cell, c) => csvCell(cell, i > 0 && c === 1)).join(","),
    );
    const url = URL.createObjectURL(
      new Blob(["﻿" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `top-organic-${platform.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="top-organic" aria-label={`Top ${platform} videos`}>
      <div className="section-top">
        <h2>Top {top.length || 10} organic {platform} videos</h2>
        {top.length > 0 && (
          <button type="button" className="button outline" onClick={csv}>
            Export CSV
          </button>
        )}
      </div>
      {top.length ? (
        <div className="table-scroll panel">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Video</th>
                <th>Posted</th>
                {columns.map(([key, label]) => (
                  <th key={key}>{label}</th>
                ))}
                <th>Engagement</th>
              </tr>
            </thead>
            <tbody>
              {top.map(({ video, row }, i) => (
                <tr key={video.id}>
                  <td>{i + 1}</td>
                  <td>
                    {onOpen ? (
                      <button
                        type="button"
                        className="row-link"
                        title="Open and edit the latest performance"
                        onClick={() => onOpen(video)}
                      >
                        {video.title}
                      </button>
                    ) : (
                      video.title
                    )}
                  </td>
                  <td>{publishedDate(video, platform) || "—"}</td>
                  {columns.map(([key]) => (
                    <td key={key}>{format(number(row[key]))}</td>
                  ))}
                  <td>{format(rate(row), "%")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="panel">No recorded {platform} views yet.</p>
      )}
      <p className="muted small">
        Latest recorded numbers, with earlier values filled in where the newest
        observation is blank. Engagement needs likes, comments, shares and saves
        all recorded.
      </p>
      {excluded.length > 0 && (
        <details className="muted small">
          <summary>
            {excluded.length} left out: boosted, with ads or off-topic
          </summary>
          <ul>
            {excluded.map(({ video, row, reason }) => (
              <li key={video.id}>
                {video.title} — {format(number(row.views))} views,{" "}
                {reasonLabel[reason]}
              </li>
            ))}
          </ul>
          <p>
            To leave a video out, start its Notes with “[{platform} BOOSTED]”
            or “[TIDAK RELEVAN ({platform})]”.
          </p>
        </details>
      )}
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
