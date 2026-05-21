import { useEffect, useMemo, useState } from "react";

import { formatSlot, slotSortValue } from "../lib/slots";
import type { Choice, Slot, VoteChoice } from "../types/poll";
import { ChoiceToggle } from "./ChoiceToggle";

interface SlotGridProps {
  slots: Slot[];
  initialVotes?: Record<string, VoteChoice>;
  onChange?: (votes: Record<string, VoteChoice>) => void;
  disabled?: boolean;
}

const EMPTY_VOTES: Record<string, VoteChoice> = {};

export function SlotGrid({ slots, initialVotes = EMPTY_VOTES, onChange, disabled = false }: SlotGridProps) {
  const sortedSlots = useMemo(
    () => [...slots].sort((left, right) => slotSortValue(left).localeCompare(slotSortValue(right))),
    [slots],
  );
  const [choices, setChoices] = useState<Record<string, Choice>>({});

  useEffect(() => {
    const next: Record<string, Choice> = {};
    for (const slot of slots) {
      next[slot.id] = initialVotes[slot.id] ?? "no";
    }
    setChoices(next);
  }, [initialVotes, slots]);

  function update(slotId: string, choice: Choice) {
    const next = { ...choices, [slotId]: choice };
    setChoices(next);
    const persisted = Object.fromEntries(
      Object.entries(next).filter((entry): entry is [string, VoteChoice] => entry[1] !== "no"),
    );
    onChange?.(persisted);
  }

  return (
    <div className="space-y-3">
      {sortedSlots.map((slot) => (
        <div
          key={slot.id}
          className="grid gap-3 rounded-md border border-neutral-200 bg-white p-3 sm:grid-cols-[1fr_minmax(310px,360px)] sm:items-center"
        >
          <div>
            <div className="text-sm font-semibold text-ink">{formatSlot(slot)}</div>
            <div className="text-xs text-neutral-500">Pacific time</div>
          </div>
          <ChoiceToggle
            name={slot.id}
            value={choices[slot.id] ?? "no"}
            disabled={disabled}
            onChange={(choice) => update(slot.id, choice)}
          />
        </div>
      ))}
    </div>
  );
}
