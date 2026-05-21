import type { PollResponse, Slot } from "../types/poll";
import { slotSortValue } from "./slots";

export interface RankedSlot {
  slot: Slot;
  yes_count: number;
  maybe_count: number;
  no_count: number;
  response_count: number;
  score: number;
  reason: string;
}

export function rankSlots(slots: Slot[], responses: PollResponse[]): RankedSlot[] {
  if (responses.length === 0) {
    return [];
  }

  return slots
    .map((slot) => {
      let yes_count = 0;
      let maybe_count = 0;
      let no_count = 0;

      for (const response of responses) {
        const choice = response.votes[slot.id];
        if (choice === "yes") {
          yes_count += 1;
        } else if (choice === "if_need_be") {
          maybe_count += 1;
        } else {
          no_count += 1;
        }
      }

      const score = yes_count + maybe_count * 0.5 - no_count;
      return {
        slot,
        yes_count,
        maybe_count,
        no_count,
        response_count: responses.length,
        score,
        reason: `${yes_count} yes, ${maybe_count} if-need-be, ${no_count} no`,
      };
    })
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score;
      if (right.yes_count !== left.yes_count) return right.yes_count - left.yes_count;
      if (left.no_count !== right.no_count) return left.no_count - right.no_count;
      return slotSortValue(left.slot).localeCompare(slotSortValue(right.slot));
    });
}

export function headlineForRankings(ranked: RankedSlot[]) {
  if (ranked.length === 0) {
    return "No responses yet";
  }
  if (ranked[0].score <= 0) {
    return "No strong consensus yet";
  }
  return ranked
    .slice(0, 3)
    .map((item) => `${item.reason} - ${item.score.toFixed(1)}`)
    .join(" | ");
}

