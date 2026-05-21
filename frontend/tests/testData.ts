import type { PollData } from "../src/types/poll";

export function pollFixture(): PollData {
  return {
    poll: {
      slug: "demo",
      title: "June Forum Date",
      created_by_name: "Zack",
      created_at: "2026-05-18T18:00:00Z",
    },
    slots: [
      { id: "slot-a", date: "2026-06-01", block: "AM" },
      { id: "slot-b", date: "2026-06-02", block: "PM" },
    ],
    responses: [
      {
        id: "resp-zack",
        name: "Zack",
        created_at: "2026-05-18T18:00:00Z",
        updated_at: "2026-05-18T18:00:00Z",
        votes: { "slot-a": "yes" },
      },
      {
        id: "resp-maya",
        name: "Maya",
        created_at: "2026-05-18T18:10:00Z",
        updated_at: "2026-05-18T18:10:00Z",
        votes: { "slot-b": "yes" },
      },
    ],
  };
}

