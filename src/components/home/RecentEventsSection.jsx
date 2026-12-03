import Link from "next/link";
import { Suspense } from "react";
import { LuArrowRight } from "react-icons/lu";
import { getRecentEvents } from "@/lib/api";
import { EventGridSkeleton } from "../StateDisplays";
import { RecentEventsClient } from "./RecentEventsClient";

async function RecentEventsLoader() {
  let events = [];
  let error = null;

  try {
    events = await getRecentEvents();
  } catch (err) {
    error = err?.message || "Unable to connect to the events server.";
  }

  return <RecentEventsClient initialEvents={events} initialError={error} />;
}

export function RecentEventsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Upcoming Events
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            The nearest upcoming social initiatives open for community participation.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-primary-hover)] dark:text-emerald-300"
        >
          Explore All Events
          <LuArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <Suspense fallback={<EventGridSkeleton count={6} />}>
        <RecentEventsLoader />
      </Suspense>
    </section>
  );
}
