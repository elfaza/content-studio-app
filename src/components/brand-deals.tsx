"use client";
import { useState } from "react";
import { dealStatuses, today, type RecordData } from "@/lib/domain";
import { currentRows, dealStats, sponsorComparison } from "@/lib/insights";
import { Dialog } from "./ui/dialog";

const rupiah = (value: number | null, digits = 0) =>
  value === null
    ? "—"
    : "Rp " +
      new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: digits,
      }).format(value);
const count = (value: number | null) =>
  value === null ? "—" : new Intl.NumberFormat("en").format(value);

const fields = [
  ["brand", "Brand", "text"],
  ["fee", "Fee (Rp)", "number"],
  ["dueDate", "Due date", "date"],
  ["deliveredDate", "Delivered date", "date"],
  ["boostedViews", "Boosted (paid) views", "number"],
] as const;

export function BrandDeals({
  deals,
  videos,
  snapshots,
  writable,
  onSave,
}: {
  deals: RecordData[];
  videos: RecordData[];
  snapshots: RecordData[];
  writable: boolean;
  onSave: (record: Record<string, string>) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const rows = currentRows(snapshots);
  const active = deals.filter((d) => d.status !== "Cancelled");
  const fees = active
    .map((d) => Number(d.fee))
    .filter((n) => Number.isFinite(n) && n > 0);
  const compare = sponsorComparison(rows, deals);
  const set = (key: string, value: string) =>
    setDraft((previous) => ({ ...previous, [key]: value }));

  return (
    <section aria-label="Brand deals">
      <div className="section-top">
        <p className="muted small">
          {active.length} active {active.length === 1 ? "deal" : "deals"} ·{" "}
          {rupiah(fees.reduce((a, b) => a + b, 0))} in fees
        </p>
        <button
          type="button"
          className="button primary"
          disabled={!writable}
          onClick={() => {
            setError("");
            setDraft({ status: "Negotiating" });
          }}
        >
          Add deal
        </button>
      </div>
      {!deals.length && (
        <p className="panel muted">
          No brand deals yet. Add one and link its video to see cost per view
          and cost per engagement.
        </p>
      )}
      {deals.map((deal) => {
        const stats = dealStats(deal, rows, today());
        const video = videos.find((v) => v.id === deal.videoId);
        return (
          <article className="panel tracker-row" key={deal.id}>
            <div className="tracker-row-top">
              <div>
                <h3>{deal.brand}</h3>
                <p className="small muted">
                  {deal.status} · {video?.title || "No video linked"}
                  {deal.dueDate ? ` · due ${deal.dueDate}` : ""}
                </p>
              </div>
              <button
                type="button"
                className="button outline"
                disabled={!writable}
                aria-label={"Edit deal: " + deal.brand}
                onClick={() => {
                  setError("");
                  setDraft({ ...deal });
                }}
              >
                Edit
              </button>
            </div>
            <dl className="platform-metrics">
              {[
                ["Fee", rupiah(Number(deal.fee) || null)],
                ["Organic views", count(stats.views)],
                ["Cost per view", rupiah(stats.cpv, 1)],
                ["Cost per engagement", rupiah(stats.cpe)],
                ["Delivery", stats.delivery || "—"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {deal.deliverables && (
              <p className="small muted">{deal.deliverables}</p>
            )}
          </article>
        );
      })}
      {compare.length > 0 && (
        <section className="panel">
          <div className="panel-heading">
            <h2>Sponsored vs organic</h2>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Videos (sponsored / organic)</th>
                  <th>Median views</th>
                  <th>Median engagement</th>
                </tr>
              </thead>
              <tbody>
                {compare.map(({ platform, paid, organic }) => (
                  <tr key={platform}>
                    <td>{platform}</td>
                    <td>
                      {paid.sample} / {organic.sample}
                    </td>
                    <td>
                      {count(paid.medianViews)} / {count(organic.medianViews)}
                    </td>
                    <td>
                      {[paid.medianEngagement, organic.medianEngagement]
                        .map((n) => (n === null ? "—" : n.toFixed(2) + "%"))
                        .join(" / ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <Dialog
        open={!!draft}
        onOpenChange={(open) => {
          if (!open) setDraft(null);
        }}
        title={draft?.id ? "Edit brand deal" : "New brand deal"}
      >
        {draft && (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setSaving(true);
              setError("");
              try {
                await onSave(draft);
                setDraft(null);
              } catch (e) {
                setError(e instanceof Error ? e.message : "Could not save");
              } finally {
                setSaving(false);
              }
            }}
          >
            <div className="form-grid">
              {fields.map(([key, label, type]) => (
                <label className="field" key={key}>
                  <span>{label}</span>
                  <input
                    type={type}
                    min={type === "number" ? 0 : undefined}
                    step={type === "number" ? "any" : undefined}
                    required={key === "brand"}
                    value={draft[key] ?? ""}
                    onChange={(e) => set(key, e.target.value)}
                  />
                </label>
              ))}
              <label className="field">
                <span>Status</span>
                <select
                  value={draft.status}
                  onChange={(e) => set("status", e.target.value)}
                >
                  {dealStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label className="field full">
                <span>Published video</span>
                <select
                  value={draft.videoId ?? ""}
                  onChange={(e) => set("videoId", e.target.value)}
                >
                  <option value="">Not posted yet</option>
                  {videos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field full">
                <span>Deliverables</span>
                <textarea
                  rows={2}
                  value={draft.deliverables ?? ""}
                  onChange={(e) => set("deliverables", e.target.value)}
                />
              </label>
              <label className="field full">
                <span>Notes</span>
                <textarea
                  rows={2}
                  value={draft.notes ?? ""}
                  onChange={(e) => set("notes", e.target.value)}
                />
              </label>
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="form-footer">
              <button
                type="submit"
                className="button primary"
                disabled={saving || !writable}
              >
                {saving ? "Saving…" : "Save deal"}
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </section>
  );
}
