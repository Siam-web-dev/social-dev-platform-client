"use client";

import { useState } from "react";
import { getRecentEvents } from "@/lib/api";
import { EventCard } from "../EventCard";
import { EmptyState, ErrorState, EventGridSkeleton } from "../StateDisplays";

export function RecentEventsClient({ initialEvents = [], initialError = null }) {
  const [events, setEvents] = useState(initialEvents);
  const [error, setError] = useState(initialError);
  const [isLoading, setIsLoading] = useState(false);

  async function handleRetry() {
    setIsLoading(true);
    setError(null);
    try {
      const freshEvents = await getRecentEvents();
      setEvents(freshEvents);
    } catch (err) {
      setError(err?.message || "Could not load upcoming events.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return <EventGridSkeleton count={6} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load recent events"
        message={error}
        onRetry={handleRetry}
      />
    );
  }

  if (!events || events.length === 0) {
    return (
      <EmptyState
        title="No upcoming events yet"
        description="Be the first to organize a community cleanup, tree plantation, or relief drive in your area."
        actionLabel="Create an Event"
        actionHref="/create-event"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
}
