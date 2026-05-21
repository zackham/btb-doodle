import { CalendarPlus } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "../components/ui/button";

export function Home() {
  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink">
      <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center">
        <div className="space-y-5">
          <div className="inline-flex rounded-full border border-neutral-200 bg-white px-3 py-1 text-sm text-neutral-600">
            Group scheduling
          </div>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">BTB Doodle</h1>
          <p className="max-w-2xl text-lg text-neutral-600">
            Create polls for forum reschedules, drinks, and other get-togethers with yes
            or if-need-be voting.
          </p>
          <Button asChild size="lg">
            <Link to="/new">
              <CalendarPlus className="h-5 w-5" />
              Create a poll
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
