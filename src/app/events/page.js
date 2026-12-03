import Link from "next/link";
import { LuCalendarPlus } from "react-icons/lu";
import { EventsExplorer } from "@/components/events/EventsExplorer";

export const metadata = {
  title: "Upcoming Events | ImpactLink",
  description:
    "Browse upcoming community cleanups, tree plantations, donation drives, and educational events.",
};

export default function UpcomingEventsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Upcoming Events
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Find active social development initiatives and join volunteers in your neighborhood.
          </p>
        </div>

        <Link
          href="/create-event"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
        >
          <LuCalendarPlus className="h-4 w-4" aria-hidden="true" />
          Host an Event
        </Link>
      </div>

      <EventsExplorer />
    </div>
  );
}
