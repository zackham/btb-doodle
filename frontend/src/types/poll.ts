export type SlotBlock = string;
export type VoteChoice = "yes" | "if_need_be";
export type Choice = VoteChoice | "no";

export interface Slot {
  id: string;
  date: string;
  block: SlotBlock;
}

export interface PollSummary {
  slug: string;
  title: string;
  created_by_name: string;
  created_at: string;
}

export interface PollListItem extends PollSummary {
  slot_count: number;
  response_count: number;
}

export interface PollResponse {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  votes: Record<string, VoteChoice>;
}

export interface PollData {
  poll: PollSummary;
  slots: Slot[];
  responses: PollResponse[];
}

export interface SlotDraft {
  date: string;
  block: SlotBlock;
  choice: VoteChoice;
}

export interface CreatePollRequest {
  title: string;
  created_by_name: string;
  slots: Array<{ date: string; block: SlotBlock }>;
  creator_votes: SlotDraft[];
}

export interface CreatePollResult {
  slug: string;
  response_id: string;
}

export interface SaveResponseRequest {
  name: string;
  votes: Array<{ slot_id: string; choice: VoteChoice }>;
}

export interface SaveResponseResult {
  response_id: string;
}

export interface Identity {
  response_id: string;
  name: string;
}
