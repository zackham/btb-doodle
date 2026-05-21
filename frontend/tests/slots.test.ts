import { describe, expect, it } from "vitest";

import {
  dateWindowAround,
  formatMonth,
  nextCalendarMonths,
  secondTuesdayOfMonth,
  standardForumDates,
} from "../src/lib/slots";

describe("slot date helpers", () => {
  it("finds the second Tuesday of a month", () => {
    expect(secondTuesdayOfMonth(2026, 5)).toBe("2026-06-09");
    expect(secondTuesdayOfMonth(2026, 6)).toBe("2026-07-14");
  });

  it("returns the next twelve standard forum dates from today", () => {
    const dates = standardForumDates(3, new Date("2026-05-18T12:00:00Z"));

    expect(dates).toEqual(["2026-06-09", "2026-07-14", "2026-08-11"]);
  });

  it("formats a month-only label in Pacific time", () => {
    expect(formatMonth("2026-06-17")).toBe("June");
  });

  it("returns the next twelve calendar months starting with the current month", () => {
    const months = nextCalendarMonths(3, new Date("2026-05-18T12:00:00Z"));

    expect(months.map((month) => month.label)).toEqual(["May 2026", "June 2026", "July 2026"]);
    expect(months.map((month) => month.standardForumDate)).toEqual([
      "2026-05-12",
      "2026-06-09",
      "2026-07-14",
    ]);
  });

  it("builds full selectable weeks around the selected forum date", () => {
    const days = dateWindowAround("2026-06-09");
    const inRange = days.filter((day) => day.inRange).map((day) => day.date);

    expect(inRange[0]).toBe("2026-05-25");
    expect(inRange.at(-1)).toBe("2026-06-28");
    expect(days.find((day) => day.date === "2026-06-09")?.isCenter).toBe(true);
  });

  it("adds a full following week when extending after the selected forum date", () => {
    const days = dateWindowAround("2026-06-09", 14, 0, 1);
    const inRange = days.filter((day) => day.inRange).map((day) => day.date);

    expect(inRange).toContain("2026-07-01");
    expect(inRange.at(-1)).toBe("2026-07-05");
  });
});
