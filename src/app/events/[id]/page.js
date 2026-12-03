import { Suspense } from "react";
import { EventDetailsClient } from "@/components/events/EventDetailsClient";
import { EventDetailSkeleton } from "@/components/StateDisplays";

export const metadata = {
  title: "Event Details | ImpactLink",
  description: "View full event details, organizer information, and join the initiative.",
};

async function EventDetailsLoader({ params }) {
  const { id } = await params;
  return <EventDetailsClient eventId={id} />;
}

export default function EventDetailsPage({ params }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<EventDetailSkeleton />}>
        <EventDetailsLoader params={params} />
      </Suspense>
    </div>
  );
}
