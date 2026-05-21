import type { Slot, SlotBlock } from "../types/poll";

export const PACIFIC_TIME_ZONE = "America/Los_Angeles";

export function isoDateFromParts(year: number, monthIndex: number, day: number) {
  const month = String(monthIndex + 1).padStart(2, "0");
  return `${year}-${month}-${String(day).padStart(2, "0")}`;
}

export function parseIsoDate(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

export function addDays(date: string, days: number) {
  const next = parseIsoDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return isoDateFromParts(next.getUTCFullYear(), next.getUTCMonth(), next.getUTCDate());
}

export function isWeekend(date: string) {
  const day = parseIsoDate(date).getUTCDay();
  return day === 0 || day === 6;
}

export function blockLabel(block: SlotBlock) {
  if (block === "AM") return "8 AM";
  if (block === "PM") return "1 PM";
  return block;
}

export function shortBlockLabel(block: SlotBlock) {
  return blockLabel(block);
}

export function formatDate(date: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC_TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    ...options,
  }).format(parseIsoDate(date));
}

export function formatMonth(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC_TIME_ZONE,
    month: "long",
  }).format(parseIsoDate(date));
}

export function formatSlot(slot: Slot) {
  return `${formatDate(slot.date)} · ${blockLabel(slot.block)}`;
}

export function slotSortValue(slot: Pick<Slot, "date" | "block">) {
  return `${slot.date}-${String(timeSortValue(slot.block)).padStart(4, "0")}-${slot.block}`;
}

export function slotKey(date: string, block: SlotBlock) {
  return `${date}|${block}`;
}

export function nextSixWeeks(extraMonths = 0) {
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = today.getUTCDay() || 7;
  const start = new Date(today);
  start.setUTCDate(today.getUTCDate() - day + 1);

  const totalDays = 42 + extraMonths * 35;
  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return isoDateFromParts(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  });
}

export function secondTuesdayOfMonth(year: number, monthIndex: number) {
  const first = new Date(Date.UTC(year, monthIndex, 1, 12));
  const firstDay = first.getUTCDay();
  const offsetToTuesday = (2 - firstDay + 7) % 7;
  const day = 1 + offsetToTuesday + 7;
  return isoDateFromParts(year, monthIndex, day);
}

export function timeSortValue(block: string) {
  if (block === "AM") return 8 * 60;
  if (block === "PM") return 13 * 60;
  const match = block.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!match) return 24 * 60;

  let hour = Number(match[1]);
  const minute = Number(match[2] ?? "0");
  const period = match[3].toUpperCase();
  if (period === "AM" && hour === 12) hour = 0;
  if (period === "PM" && hour !== 12) hour += 12;
  return hour * 60 + minute;
}

export function hourlyTimeOptions() {
  return Array.from({ length: 14 }, (_, index) => {
    const hour24 = index + 7;
    const period = hour24 < 12 ? "AM" : "PM";
    const hour12 = hour24 === 12 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    return `${hour12} ${period}`;
  });
}

export function standardForumDates(count = 12, from = new Date()) {
  const today = isoDateFromParts(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const results: string[] = [];
  let year = from.getUTCFullYear();
  let month = from.getUTCMonth();

  while (results.length < count) {
    const candidate = secondTuesdayOfMonth(year, month);
    if (candidate >= today) {
      results.push(candidate);
    }
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  return results;
}

export interface CalendarMonth {
  year: number;
  monthIndex: number;
  label: string;
  standardForumDate: string;
}

export function nextCalendarMonths(count = 12, from = new Date()): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  let year = from.getUTCFullYear();
  let monthIndex = from.getUTCMonth();

  for (let index = 0; index < count; index += 1) {
    const monthDate = new Date(Date.UTC(year, monthIndex, 1, 12));
    months.push({
      year,
      monthIndex,
      label: new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        month: "long",
        year: "numeric",
      }).format(monthDate),
      standardForumDate: secondTuesdayOfMonth(year, monthIndex),
    });

    monthIndex += 1;
    if (monthIndex > 11) {
      monthIndex = 0;
      year += 1;
    }
  }

  return months;
}

function mondayOnOrBefore(date: string) {
  const parsed = parseIsoDate(date);
  const day = parsed.getUTCDay() || 7;
  return addDays(date, 1 - day);
}

function sundayOnOrAfter(date: string) {
  const parsed = parseIsoDate(date);
  const day = parsed.getUTCDay() || 7;
  return addDays(date, 7 - day);
}

export interface DateWindowDay {
  date: string;
  inRange: boolean;
  isCenter: boolean;
}

export function dateWindowAround(centerDate: string, radiusDays = 14, extraWeeksBefore = 0, extraWeeksAfter = 0): DateWindowDay[] {
  const rangeStart = addDays(centerDate, -radiusDays - extraWeeksBefore * 7);
  const rangeEnd = addDays(centerDate, radiusDays + extraWeeksAfter * 7);
  const start = mondayOnOrBefore(rangeStart);
  const end = sundayOnOrAfter(rangeEnd);
  const days: DateWindowDay[] = [];

  for (let date = start; date <= end; date = addDays(date, 1)) {
    days.push({
      date,
      inRange: date >= start && date <= end,
      isCenter: date === centerDate,
    });
  }

  return days;
}
