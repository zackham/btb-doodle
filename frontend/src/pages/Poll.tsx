import { CalendarCheck, Copy, Edit3, Link as LinkIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { ConfettiOnSubmit } from "../components/ConfettiOnSubmit";
import { ResponseForm } from "../components/ResponseForm";
import { ResultsMatrix } from "../components/ResultsMatrix";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useCreateResponse, usePoll, useUpdateResponse } from "../hooks/usePoll";
import { useIdentity } from "../hooks/useIdentity";

type PollView = "entry" | "respond" | "results";

function sameResponderName(left: string, right: string) {
  return left.trim().toLocaleLowerCase() === right.trim().toLocaleLowerCase();
}

export function Poll({ view }: { view: PollView }) {
  const { slug = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as
    | { created?: boolean; startName?: string; successName?: string }
    | null;
  const created = Boolean(locationState?.created);
  const pollQuery = usePoll(slug);
  const { identity, setIdentity, clearIdentity } = useIdentity(slug);
  const requestedName = locationState?.startName?.trim() ?? "";
  const activeIdentity =
    requestedName && identity && !sameResponderName(requestedName, identity.name) ? null : identity;
  const createMutation = useCreateResponse(slug);
  const updateMutation = useUpdateResponse(slug, activeIdentity?.response_id ?? "");
  const [entryName, setEntryName] = useState(locationState?.startName ?? identity?.name ?? "");
  const [entryNameEdited, setEntryNameEdited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [successName, setSuccessName] = useState("");
  const successKey = useRef<string | null>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!entryNameEdited) {
      setEntryName(locationState?.startName ?? identity?.name ?? "");
    }
  }, [entryNameEdited, identity?.name, locationState?.startName, slug]);

  useEffect(() => {
    setEntryNameEdited(false);
  }, [slug]);

  useEffect(() => {
    if (created && linkRef.current) {
      linkRef.current.focus();
      linkRef.current.select();
    }
  }, [created, pollQuery.data]);

  useEffect(() => {
    if (view !== "results" || !locationState?.successName || successKey.current === location.key) {
      return;
    }
    successKey.current = location.key;
    setSuccessName(locationState.successName);
    setConfetti(true);
  }, [location.key, locationState?.successName, view]);

  const myResponse = useMemo(
    () => pollQuery.data?.responses.find((response) => response.id === activeIdentity?.response_id),
    [activeIdentity?.response_id, pollQuery.data?.responses],
  );

  const shareUrl = `${window.location.origin}/p/${slug}`;

  async function copyLink() {
    await navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function startAvailability() {
    const nextName = entryName.trim();
    if (!nextName) return;
    if (identity && !sameResponderName(nextName, identity.name)) {
      clearIdentity();
    }
    setEntryName(nextName);
    navigate(`/p/${slug}/respond`, { state: { startName: nextName } });
  }

  if (pollQuery.isLoading) {
    return <main className="min-h-screen bg-paper p-6 text-ink">Loading poll...</main>;
  }

  if (pollQuery.isError || !pollQuery.data) {
    return (
      <main className="min-h-screen bg-paper p-6 text-ink">
        <div className="mx-auto max-w-3xl rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          Poll not found.
        </div>
      </main>
    );
  }

  const data = pollQuery.data;
  const startingName = locationState?.startName ?? myResponse?.name ?? activeIdentity?.name ?? entryName ?? "";

  if (view === "entry") {
    return (
      <main className="min-h-screen bg-paper px-4 py-8 text-ink">
        <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col justify-center">
          <div className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-5 text-center text-3xl font-semibold">{data.poll.title}</h1>
            <p className="mt-2 text-center text-sm text-neutral-600">
              Add your availability so the group can find the best time.
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                startAvailability();
              }}
            >
              <label className="block text-sm font-semibold text-neutral-700" htmlFor="poll-entry-name">
                Your name
              </label>
              <Input
                id="poll-entry-name"
                autoFocus
                autoComplete="name"
                value={entryName}
                onChange={(event) => {
                  setEntryNameEdited(true);
                  setEntryName(event.target.value);
                }}
                placeholder="Name"
                className="h-12"
              />
              <Button type="submit" size="lg" disabled={!entryName.trim()} className="w-full">
                Select availability
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Link
                to={`/p/${slug}/results`}
                className="text-sm font-medium text-neutral-600 underline hover:text-ink"
              >
                View results
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-6 text-ink">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold">{data.poll.title}</h1>
              <p className="mt-1 text-neutral-600">Created by {data.poll.created_by_name}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {view === "results" ? (
                <Button asChild variant="secondary">
                  <Link to={`/p/${slug}`}>
                    <CalendarCheck className="h-4 w-4" />
                    Add availability
                  </Link>
                </Button>
              ) : null}
              {activeIdentity ? (
                <Button asChild variant="secondary">
                  <Link to={`/p/${slug}/edit/${activeIdentity.response_id}`}>
                    <Edit3 className="h-4 w-4" />
                    Edit my response
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>

          {view === "results" ? (
            <div className="grid gap-2 rounded-md border border-neutral-200 bg-white p-3 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <LinkIcon className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                <input
                  ref={linkRef}
                  readOnly
                  value={shareUrl}
                  className="h-10 w-full rounded-md border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-700 outline-none focus:border-ink"
                />
              </div>
              <Button type="button" variant={copied ? "green" : "secondary"} onClick={copyLink}>
                <Copy className="h-4 w-4" />
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
          ) : null}
        </header>

        {view === "respond" ? (
          <ResponseForm
            data={data}
            title={activeIdentity ? "Update your availability" : "Select your availability"}
            resetKey={activeIdentity?.response_id ?? `new-${slug}-${startingName}`}
            initialName={myResponse?.name ?? activeIdentity?.name ?? startingName}
            initialVotes={myResponse?.votes ?? {}}
            submitLabel={activeIdentity ? "Save response" : "Submit response"}
            isSubmitting={createMutation.isPending || updateMutation.isPending}
            onNotMe={
              activeIdentity
                ? () => {
                    clearIdentity();
                  }
                : undefined
            }
            onSubmit={async (payload) => {
              const result = activeIdentity
                ? await updateMutation.mutateAsync(payload)
                : await createMutation.mutateAsync(payload);
              setIdentity({ response_id: result.response_id, name: payload.name });
              await pollQuery.refetch();
              setSuccessName(payload.name);
              setConfetti(true);
              navigate(`/p/${slug}/results`, { state: { successName: payload.name } });
            }}
          />
        ) : (
          <ResultsMatrix data={data} />
        )}
      </div>

      <ConfettiOnSubmit
        active={view === "results" && confetti}
        name={successName}
        onDone={() => setConfetti(false)}
      />
    </main>
  );
}
