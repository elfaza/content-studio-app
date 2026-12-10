"use client";
import { number, platformPrefix, type RecordData } from "@/lib/domain";
import { currentRows, isBreakout, median } from "@/lib/insights";
import { publishedDate } from "@/lib/performance";
import { tone } from "@/lib/utils";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// The newest uploads as 9:16 covers, the shape the videos are actually watched in.
export function ReelStrip({
  videos,
  snapshots,
  platform,
}: {
  videos: RecordData[];
  snapshots: RecordData[];
  platform: string;
}) {
  const rows = currentRows(snapshots).filter((s) => s.platform === platform);
  const typical = median(rows.map((s) => number(s.views)));
  const recent = videos
    .map((video) => ({ video, date: publishedDate(video, platform) }))
    .filter((item) => item.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);
  return (
    <section className="reel" aria-label={`Latest ${platform} uploads`}>
      <h2>Latest uploads</h2>
      {!recent.length && (
        <p className="muted">
          No {platform} uploads with a publish date yet. Add the date in
          Published content.
        </p>
      )}
      <ol className="reel-track" tabIndex={0}>
        {recent.map(({ video, date }) => {
          const row = rows.find((s) => s.videoId === video.id);
          const views = row ? number(row.views) : null;
          const url = video[platformPrefix(platform) + "Url"];
          const cover = (
            <>
              <span className="reel-category">
                {video.category || "Uncategorized"}
              </span>
              {row && isBreakout(row, typical) && (
                <span className="reel-sticker">Breakout</span>
              )}
              <strong className="reel-title">{video.title}</strong>
              <span className="reel-views">
                {views === null ? "—" : compact.format(views)}
                <small> views</small>
              </span>
              <time dateTime={date}>
                {new Date(date + "T12:00:00+07:00").toLocaleDateString(
                  "en-GB",
                  {
                    day: "numeric",
                    month: "short",
                    timeZone: "Asia/Jakarta",
                  },
                )}
              </time>
            </>
          );
          return (
            <li key={video.id}>
              {url ? (
                <a
                  className="reel-cover"
                  data-tone={tone(video.category)}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {cover}
                </a>
              ) : (
                <div className="reel-cover" data-tone={tone(video.category)}>
                  {cover}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
