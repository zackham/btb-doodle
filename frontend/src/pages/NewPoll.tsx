import { CalendarPlus, ChevronLeft, GlassWater, Users } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ForumDatePicker } from "../components/ForumDatePicker";
import { MonthCalendar } from "../components/MonthCalendar";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { createPoll } from "../lib/api";
import { formatDate, formatMonth, hourlyTimeOptions, slotKey } from "../lib/slots";
import { cn } from "../lib/utils";
import type { SlotBlock, SlotDraft } from "../types/poll";

type PollKind = "forum" | "new-event";
type WizardStep = "name" | "kind" | "date" | "times" | "slots";

const FORUM_TIMES: SlotBlock[] = ["8 AM", "1 PM"];

function stepTitle(step: WizardStep, kind: PollKind | "") {
  if (step === "name") return "What is your name?";
  if (step === "kind") return "What are we scheduling?";
  if (step === "date" && kind === "forum") return "Which forum date is changing?";
  if (step === "date") return "What is the target date?";
  if (step === "times") return "What times are possible?";
  return "Slots to offer";
}

function titleForPoll(kind: PollKind, date: string) {
  if (kind === "forum") {
    return `Reschedule ${formatMonth(date)} Forum`;
  }

  const label = formatDate(date, { weekday: "short", month: "long", day: "numeric" });
  return `New event around ${label}`;
}

function stepSequence(kind: PollKind | ""): WizardStep[] {
  if (kind === "new-event") return ["name", "kind", "date", "times", "slots"];
  return ["name", "kind", "date", "slots"];
}

function WizardFrame({
  children,
  step,
  kind,
  onBack,
}: {
  children: ReactNode;
  step: WizardStep;
  kind: PollKind | "";
  onBack?: () => void;
}) {
  const steps = stepSequence(kind);
  const index = Math.max(steps.indexOf(step), 0);

  return (
    <main className="min-h-screen bg-paper px-4 py-6 text-ink">
      <section className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col">
        <header className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold uppercase text-neutral-500">
              Step {index + 1}
            </div>
            <h1 className="mt-1 text-3xl font-semibold">{stepTitle(step, kind)}</h1>
          </div>
          {onBack ? (
            <Button type="button" variant="secondary" onClick={onBack}>
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
          ) : null}
        </header>

        <div className="mt-8 flex flex-1 flex-col justify-center">{children}</div>
      </section>
    </main>
  );
}

export function NewPoll() {
  const navigate = useNavigate();
  const [step, setStep] = useState<WizardStep>("name");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<PollKind | "">("");
  const [targetDate, setTargetDate] = useState("");
  const [selectedTimes, setSelectedTimes] = useState<SlotBlock[]>([]);
  const [slots, setSlots] = useState<SlotDraft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeTimes = useMemo(() => (kind === "forum" ? FORUM_TIMES : selectedTimes), [kind, selectedTimes]);

  function continueFromName() {
    const nextName = name.trim();
    if (nextName) {
      setName(nextName);
      setStep("kind");
    }
  }

  function goBack() {
    if (step === "kind") setStep("name");
    if (step === "date") setStep("kind");
    if (step === "times") setStep("date");
    if (step === "slots") setStep(kind === "new-event" ? "times" : "date");
  }

  function chooseKind(nextKind: PollKind) {
    if (nextKind !== kind) {
      setTargetDate("");
      setSelectedTimes([]);
      setSlots([]);
    }
    setKind(nextKind);
    setStep("date");
  }

  function chooseDate(date: string) {
    if (date !== targetDate) {
      setSlots([]);
    }
    setTargetDate(date);
    if (kind === "forum") {
      setStep("slots");
    }
  }

  function toggleTime(time: SlotBlock) {
    setSelectedTimes((current) => {
      const next = current.includes(time) ? current.filter((item) => item !== time) : [...current, time];
      setSlots((currentSlots) => currentSlots.filter((slot) => next.includes(slot.block)));
      return next;
    });
  }

  async function submitPoll() {
    const creatorName = name.trim();

    if (!kind || !targetDate || activeTimes.length === 0 || slots.length === 0 || !creatorName) {
      setError("Finish each step before creating the poll.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const uniqueSlots = Array.from(
        new Map(slots.map((slot) => [slotKey(slot.date, slot.block), slot])).values(),
      ).map(({ date, block }) => ({ date, block }));

      const result = await createPoll({
        title: titleForPoll(kind, targetDate),
        created_by_name: creatorName,
        slots: uniqueSlots,
        creator_votes: slots,
      });

      window.localStorage.setItem(
        `doodle.identity.${result.slug}`,
        JSON.stringify({ response_id: result.response_id, name: creatorName }),
      );
      navigate(`/p/${result.slug}/results`, { state: { created: true } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create poll.");
    } finally {
      setSaving(false);
    }
  }

  if (step === "name") {
    return (
      <WizardFrame step={step} kind={kind}>
        <form
          className="mx-auto w-full max-w-xl space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            continueFromName();
          }}
        >
          <Input
            autoFocus
            aria-label="Your name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="h-14 text-xl"
          />
          <Button type="submit" size="lg" disabled={!name.trim()}>
            Continue
          </Button>
        </form>
      </WizardFrame>
    );
  }

  if (step === "kind") {
    return (
      <WizardFrame step={step} kind={kind} onBack={goBack}>
        <div className="mx-auto grid w-full max-w-3xl gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => chooseKind("forum")}
            className={cn(
              "rounded-md border bg-white p-6 text-left transition hover:border-ink",
              kind === "forum" ? "border-ink ring-2 ring-neutral-200" : "border-neutral-200",
            )}
          >
            <Users className="h-8 w-8 text-neutral-700" />
            <div className="mt-4 text-xl font-semibold">Reschedule a forum date</div>
            <p className="mt-2 text-sm text-neutral-600">
              Use the forum defaults: 8 AM and 1 PM.
            </p>
          </button>
          <button
            type="button"
            onClick={() => chooseKind("new-event")}
            className={cn(
              "rounded-md border bg-white p-6 text-left transition hover:border-ink",
              kind === "new-event" ? "border-ink ring-2 ring-neutral-200" : "border-neutral-200",
            )}
          >
            <GlassWater className="h-8 w-8 text-neutral-700" />
            <div className="mt-4 text-xl font-semibold">Schedule a new event</div>
            <p className="mt-2 text-sm text-neutral-600">
              Pick a target date and choose custom times from 7 AM to 8 PM.
            </p>
          </button>
        </div>
      </WizardFrame>
    );
  }

  if (step === "date") {
    const isForum = kind === "forum";
    return (
      <WizardFrame step={step} kind={kind} onBack={goBack}>
        <div className="mx-auto w-full max-w-6xl space-y-5">
          <ForumDatePicker
            value={targetDate}
            onChange={chooseDate}
            title={isForum ? "Which forum date is changing?" : "What is the ideal date?"}
            description={
              isForum
                ? "Pick the date being moved. Standard forum dates are marked, but any date can be selected."
                : "Pick the date we should center the options around."
            }
            summaryTitle={isForum ? "Forum date changing" : "Target date"}
            showStandardDates={isForum}
            collapseOnSelection={!isForum}
          />
          {isForum ? null : (
            <Button type="button" size="lg" disabled={!targetDate} onClick={() => setStep("times")}>
              Continue
            </Button>
          )}
        </div>
      </WizardFrame>
    );
  }

  if (step === "times") {
    const times = hourlyTimeOptions();
    return (
      <WizardFrame step={step} kind={kind} onBack={goBack}>
        <div className="mx-auto w-full max-w-3xl space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
            {times.map((time) => (
              <button
                key={time}
                type="button"
                aria-pressed={selectedTimes.includes(time)}
                onClick={() => toggleTime(time)}
                className={cn(
                  "h-12 rounded-md border text-sm font-semibold transition",
                  selectedTimes.includes(time)
                    ? "border-ink bg-ink text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400",
                )}
              >
                {time}
              </button>
            ))}
          </div>
          <Button type="button" size="lg" disabled={selectedTimes.length === 0} onClick={() => setStep("slots")}>
            Continue
          </Button>
        </div>
      </WizardFrame>
    );
  }

  return (
    <WizardFrame step={step} kind={kind} onBack={goBack}>
      <div className="space-y-5">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-xl font-semibold text-ink">Slots to offer</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Centered on {formatDate(targetDate, { weekday: "long", month: "long", day: "numeric" })}.
            Weekends are available and highlighted.
          </p>
        </div>

        {error ? (
          <div role="alert" className="mx-auto max-w-5xl rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <MonthCalendar
          value={slots}
          onChange={setSlots}
          centerDate={targetDate}
          centerLabel={kind === "forum" ? "Date changing" : "Target date"}
          timeOptions={activeTimes}
        />

        <div className="mx-auto flex max-w-5xl justify-end">
          <Button type="button" size="lg" disabled={slots.length === 0 || saving} onClick={submitPoll}>
            <CalendarPlus className="h-5 w-5" />
            {saving ? "Creating..." : "Create poll"}
          </Button>
        </div>
      </div>
    </WizardFrame>
  );
}
