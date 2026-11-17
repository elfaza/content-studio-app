import { expect, it } from "vitest";
import { ideaCalendarPlans } from "../src/lib/calendar";
import type { RecordData } from "../src/lib/domain";
const idea = (extras: Record<string, string> = {}): RecordData => ({
  id: "idea",
  version: "1",
  title: "A planned story",
  platform: "All",
  plannedDate: "2026-11-17",
  status: "Idea",
  category: "Work",
  ...extras,
});
const filter = {
  platform: "All platforms",
  category: "All categories",
  query: "",
};
it("shows sheet plans without creating schedules and respects filters and inactive ideas", () => {
  const input = [
    idea(),
    idea({ id: "cancel", status: "Cancelled" }),
    idea({ id: "archive", archived: "true" }),
    idea({ id: "published", status: "Published" }),
    idea({ id: "invalid", plannedDate: "2026-02-30" }),
    idea({ id: "empty", plannedDate: "" }),
  ];
  const original = JSON.stringify(input);
  expect(ideaCalendarPlans(input, [], filter).map((i) => i.id)).toEqual([
    "idea",
  ]);
  expect(
    ideaCalendarPlans(input, [], { ...filter, platform: "TikTok" }),
  ).toHaveLength(1);
  expect(
    ideaCalendarPlans(input, [], { ...filter, category: "Other" }),
  ).toHaveLength(0);
  expect(
    ideaCalendarPlans(input, [], { ...filter, query: "missing" }),
  ).toHaveLength(0);
  expect(
    ideaCalendarPlans([idea({ platform: "Instagram" })], [], {
      ...filter,
      platform: "TikTok",
    }),
  ).toHaveLength(0);
  expect(JSON.stringify(input)).toBe(original);
});
it("avoids a duplicate visible schedule on the same date while retaining unscheduled platforms", () => {
  const schedule = [
    {
      id: "s",
      version: "1",
      contentId: "idea",
      date: "2026-11-17",
      platform: "Instagram",
      status: "Scheduled",
    },
  ];
  expect(ideaCalendarPlans([idea()], schedule, filter)).toHaveLength(0);
  expect(
    ideaCalendarPlans([idea()], schedule, { ...filter, platform: "TikTok" }),
  ).toHaveLength(1);
  expect(
    ideaCalendarPlans(
      [idea()],
      schedule.map((s) => ({ ...s, status: "Cancelled" })),
      filter,
    ),
  ).toHaveLength(1);
  expect(
    ideaCalendarPlans(
      [idea()],
      schedule.map((s) => ({ ...s, date: "2026-11-18" })),
      filter,
    ),
  ).toHaveLength(1);
});
