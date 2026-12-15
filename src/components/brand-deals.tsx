"use client";
import { useState } from "react";
import {
  committedDealStatuses,
  dealStatuses,
  openDealStatuses,
  today,
  type RecordData,
} from "@/lib/domain";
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
  ["contact", "Contact person", "text"],
  ["fee", "Fee (Rp)", "number"],
  ["pitchedDate", "Pitched on", "date"],
  ["followUpDate", "Follow up on", "date"],
  ["dueDate", "Due date", "date"],
  ["deliveredDate", "Delivered date", "date"],
  ["boostedViews", "Boosted (paid) views", "number"],
] as const;
// The next step from each stage; a lost deal has none.
const next: Record<string, string> = {
  Pitching: "In review",
  "In review": "Negotiating",
  Negotiating: "Deal",
  Deal: "Delivered",
  Delivered: "Paid",
};
const stageFilters: [string, readonly string[]][] = [
  ["All", dealStatuses],
  ["Pitching", ["Pitching"]],
  ["In review", ["In review"]],
  ["Negotiating", ["Negotiating"]],
  ["Deal", ["Deal"]],
  ["Delivered", ["Delivered"]],
  ["Paid", ["Paid"]],
  ["Closed", ["Declined", "Cancelled"]],
];
const sumFees = (deals: RecordData[]) =>
  deals.reduce((total, d) => total + (Number(d.fee) || 0), 0);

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
  const [filter, setFilter] = useState("All");
  const rows = currentRows(snapshots);
  const compare = sponsorComparison(rows, deals);
  const open = deals.filter((d) => openDealStatuses.includes(d.status));
  const committed = deals.filter((d) =>
    committedDealStatuses.includes(d.status),
  );
  const shown = (stageFilters.find(([name]) => name === filter) ??
    stageFilters[0])[1];
  const list = deals
    .filter((d) => shown.includes(d.status))
    .sort(
      (a, b) =>
        dealStatuses.indexOf(a.status as (typeof dealStatuses)[number]) -
        dealStatuses.indexOf(b.status as (typeof dealStatuses)[number]),
    );
  const set = (key: string, value: string) =>
    setDraft((previous) => ({ ...previous, [key]: value }));
  const advance = async (deal: RecordData) => {
    setError("");
    const status = next[deal.status];
    try {
      await onSave({
        ...deal,
        status,
        ...(status === "Delivered" && !deal.deliveredDate
          ? { deliveredDate: today() }
          : {}),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    }
  };

  return (
    <section aria-label="Brand deals">
      <div className="section-top">
        <p className="muted small">
          {open.length} in the pitch pipeline ({rupiah(sumFees(open))}) ·{" "}
          {committed.length} agreed or done ({rupiah(sumFees(committed))})
        </p>
        <button
          type="button"
          className="button primary"
          disabled={!writable}
          onClick={() => {
            setError("");
            setDraft({ status: "Pitching", pitchedDate: today() });
          }}
        >
          Add deal
        </button>
      </div>
      <div className="deal-stages" role="group" aria-label="Filter by stage">
        {stageFilters.map(([name, statuses]) => (
          <button
            type="button"
            key={name}
            className={"chip" + (filter === name ? " active" : "")}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}{" "}
            <span className="muted">
              {deals.filter((d) => statuses.includes(d.status)).length}
            </span>
          </button>
        ))}
      </div>
      {error && !draft && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!deals.length && (
        <p className="panel muted">
          No brand deals yet. Add a brand when you send a pitch, then move it
          forward as they reply. Link its video once it is posted to see cost
          per view and cost per engagement.
        </p>
      )}
      {deals.length > 0 && !list.length && (
        <p className="panel muted">No deals in this stage.</p>
      )}
      {list.map((deal) => {
        const stats = dealStats(deal, rows, today());
        const video = videos.find((v) => v.id === deal.videoId);
        const isOpen = openDealStatuses.includes(deal.status);
        const followUp =
          isOpen && deal.followUpDate && deal.followUpDate <= today();
        return (
          <article className="panel tracker-row" key={deal.id}>
            <div className="tracker-row-top">
              <div>
                <h3>{deal.brand}</h3>
                <p className="small muted">
                  <span className="chip static">{deal.status}</span>
                  {deal.contact ? ` · ${deal.contact}` : ""}
                  {video ? ` · ${video.title}` : ""}
                  {deal.dueDate ? ` · due ${deal.dueDate}` : ""}
                </p>
              </div>
              <div className="button-group">
                {next[deal.status] && (
                  <button
                    type="button"
                    className="button primary"
                    disabled={!writable}
                    onClick={() => advance(deal)}
                  >
                    Move to {next[deal.status]}
                  </button>
                )}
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
            </div>
            <dl className="platform-metrics">
              {(isOpen || !committedDealStatuses.includes(deal.status)
                ? [
                    ["Fee", rupiah(Number(deal.fee) || null)],
                    ["Pitched", deal.pitchedDate || "—"],
                    [
                      "Follow up",
                      followUp
                        ? `${deal.followUpDate} · due now`
                        : deal.followUpDate || "—",
                    ],
                  ]
                : [
                    ["Fee", rupiah(Number(deal.fee) || null)],
                    ["Organic views", count(stats.views)],
                    ["Cost per view", rupiah(stats.cpv, 1)],
                    ["Cost per engagement", rupiah(stats.cpe)],
                    ["Delivery", stats.delivery || "—"],
                  ]
              ).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {deal.deliverables && (
              <p className="small muted">{deal.deliverables}</p>
            )}
            {deal.notes && <p className="small muted">{deal.notes}</p>}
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
              <label className="field full">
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
