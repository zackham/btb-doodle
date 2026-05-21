import { CalendarDays, Pencil } from "lucide-react";
import { useEffect, useState } from "react";

import { formatDate, nextCalendarMonths } from "../lib/slots";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";

interface ForumDatePickerProps {
  value: string;
  onChange: (date: string) => void;
  fromDate?: Date;
  title?: string;
  description?: string;
  summaryTitle?: string;
  showStandardDates?: boolean;
  collapseOnSelection?: boolean;
}

function monthCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1, 12));
  const firstDay = first.getUTCDay() || 7;
  const start = new Date(first);
  start.setUTCDate(first.getUTCDate() - firstDay + 1);

  return Array.from({ length: 42 }, (_, index) => {
    const cell = new Date(start);
    cell.setUTCDate(start.getUTCDate() + index);
    const iso = `${cell.getUTCFullYear()}-${String(cell.getUTCMonth() + 1).padStart(2, "0")}-${String(
      cell.getUTCDate(),
    ).padStart(2, "0")}`;
    return {
      iso,
      day: cell.getUTCDate(),
      inMonth: cell.getUTCMonth() === month,
    };
  });
}

export function ForumDatePicker({
  value,
  onChange,
  fromDate,
  title = "Which forum date is changing?",
  description = "Standard forum dates are the second Tuesday of each month.",
  summaryTitle = "Forum date changing",
  showStandardDates = true,
  collapseOnSelection = true,
}: ForumDatePickerProps) {
  const months = nextCalendarMonths(12, fromDate);
  const referenceDate = fromDate ?? new Date();
  const today = `${referenceDate.getUTCFullYear()}-${String(referenceDate.getUTCMonth() + 1).padStart(
    2,
    "0",
  )}-${String(referenceDate.getUTCDate()).padStart(2, "0")}`;
  const [expanded, setExpanded] = useState(!collapseOnSelection || !value);

  useEffect(() => {
    if (!collapseOnSelection) {
      setExpanded(true);
    } else if (value) {
      setExpanded(false);
    }
  }, [collapseOnSelection, value]);

  function selectDate(date: string) {
    onChange(date);
    if (collapseOnSelection) {
      setExpanded(false);
    }
  }

  if (value && !expanded) {
    return (
      <section className="rounded-md border border-neutral-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-neutral-500" />
            <div>
              <h2 className="text-lg font-semibold text-ink">{summaryTitle}</h2>
              <p className="text-sm text-neutral-600">
                {formatDate(value, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </p>
            </div>
          </div>
          <Button type="button" variant="secondary" onClick={() => setExpanded(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-neutral-500" />
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
      </div>
      <p className="mt-1 text-sm text-neutral-600">{description}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((month) => {
          return (
            <div key={`${month.year}-${month.monthIndex}`} className="rounded-md border border-neutral-200 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-ink">{month.label}</div>
                {showStandardDates ? (
                  <div className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-600">
                    Standard:{" "}
                    {formatDate(month.standardForumDate, { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                ) : null}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-neutral-400">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                  <div key={`${day}-${index}`}>{day}</div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                {monthCells(month.year, month.monthIndex).map((cell) => {
                  const isStandardForumDate = cell.iso === month.standardForumDate;
                  const selectable = cell.inMonth && cell.iso >= today;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={!selectable}
                      aria-pressed={value === cell.iso}
                      onClick={() => selectDate(cell.iso)}
                      aria-label={`${formatDate(cell.iso, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}${showStandardDates && isStandardForumDate ? " standard forum date" : ""}`}
                      className={cn(
                        "h-7 rounded text-neutral-400 transition",
                        selectable && "text-neutral-700 hover:bg-neutral-100",
                        showStandardDates &&
                          isStandardForumDate &&
                          cell.inMonth &&
                          "font-semibold text-ink ring-1 ring-neutral-300",
                        value === cell.iso && "bg-ink text-white ring-ink hover:bg-ink",
                      )}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
