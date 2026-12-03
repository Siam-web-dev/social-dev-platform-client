import { Suspense } from "react";
import { EditEventClient } from "@/components/events/EditEventClient";
import { EventDetailSkeleton } from "@/components/StateDisplays";

export const metadata = {
  title: "Edit Event | ImpactLink",
  description: "Update your social development event details.",
};

async function EditEventLoader({ params }) {
  const { id } = await params;
  return <EditEventClient eventId={id} />;
}

export default function EditEventPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
          <EventDetailSkeleton />
        </div>
      }
    >
      <EditEventLoader params={params} />
    </Suspense>
  );
}
