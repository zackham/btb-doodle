import { describe, expect, it } from "vitest";

import { headlineForRankings, rankSlots } from "../src/lib/ranking";
import type { PollResponse, Slot } from "../src/types/poll";

const slots: Slot[] = [
  { id: "a", date: "2026-06-02", block: "PM" },
  { id: "b", date: "2026-06-01", block: "AM" },
  { id: "c", date: "2026-06-01", block: "PM" },
];

function response(votes: PollResponse["votes"]): PollResponse {
  return {
    id: crypto.randomUUID(),
    name: "Person",
    created_at: "2026-05-18T18:00:00Z",
    updated_at: "2026-05-18T18:00:00Z",
    votes,
  };
}

describe("ranking", () => {
  it("returns no rankings with zero responses", () => {
    expect(rankSlots(slots, [])).toEqual([]);
    expect(headlineForRankings([])).toBe("No responses yet");
  });

  it("scores one submitted no as -1", () => {
    const ranked = rankSlots(slots.slice(0, 1), [response({})]);
    expect(ranked[0].score).toBe(-1);
    expect(ranked[0].no_count).toBe(1);
  });

  it("computes mixed yes and if-need-be arithmetic", () => {
    const ranked = rankSlots(slots.slice(0, 1), [
      response({ a: "yes" }),
      response({ a: "yes" }),
      response({ a: "yes" }),
      response({ a: "yes" }),
      response({ a: "if_need_be" }),
      response({ a: "if_need_be" }),
      response({}),
    ]);
    expect(ranked[0].score).toBe(4);
  });

  it("tie-breaks by most yes and then earliest slot", () => {
    const ranked = rankSlots(slots, [
      response({ a: "yes", b: "if_need_be", c: "if_need_be" }),
      response({ a: "yes", b: "if_need_be", c: "if_need_be" }),
      response({ a: "yes", b: "if_need_be", c: "if_need_be" }),
      response({ b: "if_need_be", c: "if_need_be" }),
      response({}),
      response({}),
      response({}),
    ]);

    expect(ranked.map((item) => item.slot.id)).toEqual(["a", "b", "c"]);
  });

  it("uses no strong consensus for non-positive top score", () => {
    const ranked = rankSlots(slots, [response({}), response({})]);
    expect(headlineForRankings(ranked)).toBe("No strong consensus yet");
  });
});

