import { BarChart3, CalendarDays, Edit3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";

import { rankSlots, type RankedSlot } from "../lib/ranking";
import { formatSlot, slotSortValue } from "../lib/slots";
import { cn } from "../lib/utils";
import type { PollData, VoteChoice } from "../types/poll";
import { Button } from "./ui/button";

function choiceClass(choice: VoteChoice | undefined) {
  if (choice === "yes") return "bg-green-600 text-white";
  if (choice === "if_need_be") return "bg-amber-200 text-amber-950";
  return "bg-neutral-200 text-neutral-600";
}

function choiceLabel(choice: VoteChoice | undefined) {
  if (choice === "yes") return "Yes";
  if (choice === "if_need_be") return "If need be";
  return "No";
}

function chronologicalRankMap(ranked: RankedSlot[]) {
  return new Map(ranked.map((item) => [item.slot.id, item]));
}

function AvailabilityBreakdown({ item }: { item: RankedSlot }) {
  const total = Math.max(item.response_count, 1);
  const segments = [
    { count: item.yes_count, className: "bg-green-600", label: "Yes" },
    { count: item.maybe_count, className: "bg-amber-300", label: "If need be" },
    { count: item.no_count, className: "bg-neutral-300", label: "No" },
  ].filter((segment) => segment.count > 0);

  return (
    <div>
      <div className="flex h-2 overflow-hidden rounded-full bg-neutral-100">
        {segments.map((segment) => (
          <div
            key={segment.label}
            className={segment.className}
            style={{ width: `${(segment.count / total) * 100}%` }}
            title={`${segment.count} ${segment.label}`}
          />
        ))}
      </div>
      <div className="mt-2 text-xs text-neutral-500">
        {item.yes_count} yes / {item.maybe_count} maybe / {item.no_count} no
      </div>
    </div>
  );
}

export function ResultsMatrix({ data }: { data: PollData }) {
  const [sort, setSort] = useState<"chronological" | "score">("chronological");
  const ranked = useMemo(() => rankSlots(data.slots, data.responses), [data]);
  const rankMap = useMemo(() => chronologicalRankMap(ranked), [ranked]);
  const rows = useMemo(() => {
    if (sort === "score") return ranked;
    return [...data.slots]
      .sort((left, right) => slotSortValue(left).localeCompare(slotSortValue(right)))
      .map((slot) => rankMap.get(slot.id))
      .filter((item): item is RankedSlot => Boolean(item));
  }, [data.slots, rankMap, ranked, sort]);

  if (data.responses.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
        <div className="text-lg font-semibold text-ink">No responses yet</div>
        <p className="mt-1 text-sm text-neutral-600">Share the secret URL to start collecting votes.</p>
      </div>
    );
  }

  const topThree = ranked.slice(0, 3);

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <BarChart3 className="h-4 w-4" />
              Top candidates
            </div>
            <p className="mt-1 text-sm text-neutral-500">
              Ranked by yes votes, if-need-be votes, and hard no votes.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {topThree.map((item, index) => (
            <div
              key={item.slot.id}
              className={cn(
                "rounded-md border bg-white p-4",
                index === 0 ? "border-green-300" : "border-neutral-200",
              )}
            >
              <div className="text-xs font-semibold uppercase text-neutral-500">#{index + 1}</div>
              <div className="mt-2 font-semibold text-ink">{formatSlot(item.slot)}</div>
              <div className="mt-1 text-sm text-neutral-600">Score {item.score.toFixed(1)}</div>
              <div className="mt-3">
                <AvailabilityBreakdown item={item} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <CalendarDays className="h-4 w-4" />
              Full matrix
            </div>
            <p className="mt-1 text-sm text-neutral-500">
              Compare every respondent across every proposed slot.
            </p>
          </div>
          <div className="inline-flex rounded-md border border-neutral-200 bg-white p-1">
            <Button
              type="button"
              size="sm"
              aria-pressed={sort === "chronological"}
              variant={sort === "chronological" ? "default" : "ghost"}
              onClick={() => setSort("chronological")}
            >
              Chronological
            </Button>
            <Button
              type="button"
              size="sm"
              aria-pressed={sort === "score"}
              variant={sort === "score" ? "default" : "ghost"}
              onClick={() => setSort("score")}
            >
              Score
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="sticky left-0 z-10 min-w-56 bg-neutral-50 px-3 py-3">Slot</th>
                <th className="min-w-48 px-3 py-3">Score</th>
                {data.responses.map((response) => (
                  <th key={response.id} className="min-w-28 px-3 py-3">
                    {response.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.slot.id} className="border-t border-neutral-200 hover:bg-neutral-50">
                  <th className="sticky left-0 z-10 bg-white px-3 py-3 text-left font-semibold text-ink">
                    {formatSlot(item.slot)}
                  </th>
                  <td className="px-3 py-3 text-neutral-700">
                    <div className="font-semibold">{item.score.toFixed(1)}</div>
                    <div className="text-xs text-neutral-500">
                      {item.yes_count} yes / {item.maybe_count} maybe / {item.no_count} no
                    </div>
                    <div className="mt-1 inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-xs">
                      {item.response_count} of {data.responses.length} responded
                    </div>
                  </td>
                  {data.responses.map((response) => {
                    const choice = response.votes[item.slot.id];
                    return (
                      <td key={response.id} className="px-3 py-3">
                        <span
                          title={`${response.name}: ${choiceLabel(choice)}`}
                          className={cn(
                            "inline-flex h-8 min-w-20 items-center justify-center rounded-md px-2 text-xs font-semibold",
                            choiceClass(choice),
                          )}
                        >
                          {choiceLabel(choice)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <details className="rounded-md border border-neutral-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-semibold text-ink">Edit responses</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.responses.map((response) => (
            <Button key={response.id} asChild variant="secondary" size="sm">
              <Link to={`/p/${data.poll.slug}/edit/${response.id}`}>
                <Edit3 className="h-4 w-4" />
                {response.name}
              </Link>
            </Button>
          ))}
        </div>
      </details>
    </div>
  );
}
