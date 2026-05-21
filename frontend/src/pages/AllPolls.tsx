import { CalendarDays, ChevronRight, ClipboardList, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "../components/ui/button";
import { usePolls } from "../hooks/usePoll";
import type { PollListItem } from "../types/poll";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function countLabel(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function createdLabel(poll: PollListItem) {
  const createdAt = new Date(poll.created_at);
  if (Number.isNaN(createdAt.getTime())) {
    return `Created by ${poll.created_by_name}`;
  }
  return `Created by ${poll.created_by_name} on ${dateFormatter.format(createdAt)}`;
}

export function AllPolls() {
  const pollsQuery = usePolls();
  const polls = pollsQuery.data ?? [];

  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink">
      <section className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link className="text-sm font-semibold text-neutral-500 hover:text-ink" to="/">
              BTB Doodle
            </Link>
            <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">All polls</h1>
          </div>
          <Button asChild>
            <Link to="/new">
              <Plus className="h-4 w-4" />
              New poll
            </Link>
          </Button>
        </header>

        {pollsQuery.isLoading ? (
          <div className="rounded-md border border-neutral-200 bg-white p-5 text-neutral-600">
            Loading polls...
          </div>
        ) : null}

        {pollsQuery.isError ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-5 text-red-700">
            Could not load polls.
          </div>
        ) : null}

        {!pollsQuery.isLoading && !pollsQuery.isError && polls.length === 0 ? (
          <div className="rounded-md border border-neutral-200 bg-white p-6">
            <div className="flex items-center gap-3 text-neutral-700">
              <ClipboardList className="h-5 w-5" />
              <p>No polls yet.</p>
            </div>
          </div>
        ) : null}

        {polls.length > 0 ? (
          <div className="space-y-3">
            {polls.map((poll) => (
              <article
                className="rounded-md border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-neutral-300"
                key={poll.slug}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <Link
                      className="group inline-flex max-w-full items-center gap-2 text-lg font-semibold hover:text-neutral-700"
                      to={`/p/${poll.slug}/results`}
                    >
                      <span className="truncate">{poll.title}</span>
                      <ChevronRight className="h-4 w-4 flex-none transition group-hover:translate-x-0.5" />
                    </Link>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600">
                      <span>{createdLabel(poll)}</span>
                      <span className="hidden text-neutral-300 sm:inline">/</span>
                      <span>{countLabel(poll.response_count, "response")}</span>
                      <span className="hidden text-neutral-300 sm:inline">/</span>
                      <span>{countLabel(poll.slot_count, "slot")}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="secondary">
                      <Link to={`/p/${poll.slug}`}>
                        <CalendarDays className="h-4 w-4" />
                        Select availability
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link to={`/p/${poll.slug}/results`}>Results</Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
