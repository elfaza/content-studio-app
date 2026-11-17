import { stage, type RecordData } from "./domain";

// Sheet plans are displayed directly; they never create schedule rows.
export function ideaCalendarPlans(
  ideas: RecordData[],
  schedule: RecordData[],
  filter: { platform: string; category: string; query: string },
) {
  return ideas.filter((idea) => {
    const date = idea.plannedDate;
    if (
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date + "T00:00:00Z")) ||
      new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date ||
      idea.archived === "true" ||
      ["Cancelled", "Published"].includes(stage(idea.status || ""))
    )
      return false;
    if (
      filter.category !== "All categories" &&
      idea.category !== filter.category
    )
      return false;
    if (!(idea.title || "").toLowerCase().includes(filter.query.toLowerCase()))
      return false;
    if (
      filter.platform !== "All platforms" &&
      idea.platform &&
      idea.platform !== "All" &&
      idea.platform !== filter.platform
    )
      return false;
    return !schedule.some(
      (s) =>
        s.contentId === idea.id &&
        s.date === date &&
        s.status !== "Cancelled" &&
        (filter.platform === "All platforms" ||
          s.platform === filter.platform ||
          s.platform === "All"),
    );
  });
}
