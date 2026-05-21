import { Send } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

import type { PollData, SaveResponseRequest, VoteChoice } from "../types/poll";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { SlotGrid } from "./SlotGrid";

interface ResponseFormProps {
  data: PollData;
  initialName?: string;
  initialVotes?: Record<string, VoteChoice>;
  resetKey: string;
  title: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (payload: SaveResponseRequest) => Promise<void> | void;
  onNotMe?: () => void;
}

const EMPTY_VOTES: Record<string, VoteChoice> = {};

export function ResponseForm({
  data,
  initialName = "",
  initialVotes = EMPTY_VOTES,
  resetKey,
  title,
  submitLabel = "Submit response",
  isSubmitting = false,
  onSubmit,
  onNotMe,
}: ResponseFormProps) {
  const [name, setName] = useState(() => initialName);
  const [votes, setVotes] = useState<Record<string, VoteChoice>>(() => ({ ...initialVotes }));
  const lastResetKey = useRef(resetKey);

  useEffect(() => {
    if (lastResetKey.current === resetKey) return;
    lastResetKey.current = resetKey;
    setName(initialName);
    setVotes({ ...initialVotes });
  }, [initialName, initialVotes, resetKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setName(trimmedName);

    await onSubmit({
      name: trimmedName,
      votes: Object.entries(votes).map(([slot_id, choice]) => ({ slot_id, choice })),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-28">
      <div className="rounded-md border border-neutral-200 bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-sm text-neutral-600">No is selected unless you choose otherwise.</p>
          </div>
          {onNotMe ? (
            <button type="button" className="text-sm font-medium text-neutral-600 underline" onClick={onNotMe}>
              Not me
            </button>
          ) : null}
        </div>
        <label className="mt-4 block text-sm font-semibold text-neutral-700" htmlFor="response-name">
          Your name
        </label>
        <Input
          id="response-name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          className="mt-1"
        />
      </div>

      <SlotGrid slots={data.slots} initialVotes={votes} disabled={isSubmitting} onChange={setVotes} />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-paper/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_rgba(17,24,39,0.08)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl justify-end">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || name.trim().length === 0}
            className="w-full sm:w-auto sm:min-w-52"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
