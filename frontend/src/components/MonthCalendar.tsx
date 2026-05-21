import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "../lib/utils";
import {
  dateWindowAround,
  formatDate,
  isWeekend,
  nextSixWeeks,
  shortBlockLabel,
  slotKey,
  type DateWindowDay,
} from "../lib/slots";
import type { SlotBlock, SlotDraft, VoteChoice } from "../types/poll";
import { Button } from "./ui/button";

interface MonthCalendarProps {
  value: SlotDraft[];
  onChange: (value: SlotDraft[]) => void;
  centerDate?: string;
  centerLabel?: string;
  timeOptions?: SlotBlock[];
}

const DEFAULT_TIME_OPTIONS: SlotBlock[] = ["8 AM", "1 PM"];

function cycleChoice(current: VoteChoice | undefined, forceMaybe: boolean): VoteChoice | null {
  if (forceMaybe) return "if_need_be";
  if (!current) return "yes";
  if (current === "yes") return "if_need_be";
  return null;
}

function choiceLabel(choice: VoteChoice | undefined) {
  if (choice === "yes") return "Selected";
  if (choice === "if_need_be") return "If need be";
  return "Not selected";
}

export function MonthCalendar({
  value,
  onChange,
  centerDate,
  centerLabel = "Target date",
  timeOptions = DEFAULT_TIME_OPTIONS,
}: MonthCalendarProps) {
  const [extraMonths, setExtraMonths] = useState(0);
  const [extraWeeksBefore, setExtraWeeksBefore] = useState(0);
  const [extraWeeksAfter, setExtraWeeksAfter] = useState(0);
  const longPressed = useRef<string | null>(null);
  const timers = useRef<Record<string, number>>({});

  useEffect(() => {
    setExtraWeeksBefore(0);
    setExtraWeeksAfter(0);
  }, [centerDate]);

  const selected = useMemo(() => {
    const map: Record<string, VoteChoice> = {};
    for (const slot of value) {
      map[slotKey(slot.date, slot.block)] = slot.choice;
    }
    return map;
  }, [value]);

  const days = useMemo<DateWindowDay[]>(() => {
    if (centerDate) {
      return dateWindowAround(centerDate, 14, extraWeeksBefore, extraWeeksAfter);
    }
    return nextSixWeeks(extraMonths).map((date) => ({ date, inRange: true, isCenter: false }));
  }, [centerDate, extraMonths, extraWeeksAfter, extraWeeksBefore]);
  const weeks = useMemo(() => {
    const grouped: DateWindowDay[][] = [];
    for (let index = 0; index < days.length; index += 7) {
      grouped.push(days.slice(index, index + 7));
    }
    return grouped;
  }, [days]);

  function setSlot(date: string, block: SlotBlock, forceMaybe = false) {
    const key = slotKey(date, block);
    const nextChoice = cycleChoice(selected[key], forceMaybe);
    const next = value.filter((slot) => slotKey(slot.date, slot.block) !== key);
    if (nextChoice) {
      next.push({ date, block, choice: nextChoice });
    }
    next.sort((left, right) => {
      const dateCompare = left.date.localeCompare(right.date);
      if (dateCompare !== 0) return dateCompare;
      return timeOptions.indexOf(left.block) - timeOptions.indexOf(right.block);
    });
    onChange(next);
  }

  function startPress(date: string, block: SlotBlock) {
    const key = slotKey(date, block);
    timers.current[key] = window.setTimeout(() => {
      longPressed.current = key;
      setSlot(date, block, true);
    }, 450);
  }

  function endPress(date: string, block: SlotBlock) {
    const key = slotKey(date, block);
    window.clearTimeout(timers.current[key]);
    delete timers.current[key];
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        Click to add. Click again for if need be. Click a third time to remove.
      </div>

      {centerDate ? (
        <Button type="button" variant="secondary" onClick={() => setExtraWeeksBefore((count) => count + 1)}>
          Add previous week
        </Button>
      ) : null}

      <div className="overflow-x-auto">
        <div className="min-w-[760px] space-y-2">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase text-neutral-500">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={week.map((day) => day.date).join("-")} className="grid grid-cols-7 gap-2">
              {week.map((day) => {
                const weekend = isWeekend(day.date);
                const disabled = !day.inRange;
                return (
                  <div
                    key={day.date}
                    data-weekend={weekend}
                    className={cn(
                      "min-h-32 rounded-md border p-2",
                      disabled
                        ? "border-neutral-200 bg-neutral-100 text-neutral-400"
                        : weekend
                          ? "border-amber-200 bg-amber-50"
                          : "border-neutral-200 bg-white",
                      day.isCenter && "border-ink",
                    )}
                  >
                    <div className="mb-2 text-sm font-semibold">
                      {formatDate(day.date, { weekday: undefined })}
                      {day.isCenter ? (
                        <span className="mt-1 block text-[10px] font-semibold uppercase text-neutral-500">
                          {centerLabel}
                        </span>
                      ) : null}
                    </div>
                    <div className="grid gap-2">
                      {timeOptions.map((block) => {
                        const key = slotKey(day.date, block);
                        const choice = selected[key];
                        return (
                          <button
                            key={block}
                            type="button"
                            disabled={disabled}
                            aria-pressed={choice ? "true" : "false"}
                            aria-label={`${day.date} ${shortBlockLabel(block)} ${choiceLabel(choice)}`}
                            onPointerDown={() => startPress(day.date, block)}
                            onPointerUp={() => endPress(day.date, block)}
                            onPointerLeave={() => endPress(day.date, block)}
                            onClick={(event) => {
                              if (longPressed.current === key) {
                                longPressed.current = null;
                                return;
                              }
                              setSlot(day.date, block, event.shiftKey);
                            }}
                            className={cn(
                              "h-9 rounded-md border text-sm font-semibold transition disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral-400",
                              !choice && "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                              choice === "yes" && "border-green-600 bg-green-600 text-white",
                              choice === "if_need_be" &&
                                "border-amber-400 bg-amber-300 text-neutral-950",
                            )}
                          >
                            {shortBlockLabel(block)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {centerDate ? null : (
        <Button type="button" variant="secondary" onClick={() => setExtraMonths((count) => count + 1)}>
          Add another month
        </Button>
      )}

      {centerDate ? (
        <Button type="button" variant="secondary" onClick={() => setExtraWeeksAfter((count) => count + 1)}>
          Add next week
        </Button>
      ) : null}
    </div>
  );
}
