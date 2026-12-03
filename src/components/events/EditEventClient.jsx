"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowLeft } from "react-icons/lu";
import { EventForm } from "@/components/EventForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ErrorState, EventDetailSkeleton } from "@/components/StateDisplays";
import { getEventById, updateEvent } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

function EditEventContent({ eventId }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isForbidden, setIsForbidden] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const userId = session?.user?.id;

  const loadEvent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    setIsForbidden(false);
    try {
      const data = await getEventById(eventId);
      if (!data) {
        setLoadError("Event not found.");
        return;
      }

      if (userId && data.createdBy?.userId !== userId) {
        setIsForbidden(true);
        setLoadError("Forbidden: you can only edit events that you created.");
        return;
      }

      setEvent(data);
    } catch (err) {
      if (err?.status === 404) {
        setLoadError("Event not found.");
      } else {
        setLoadError(err?.message || "Failed to load event details.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [eventId, userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getEventById(eventId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setLoadError("Event not found.");
          return;
        }
        if (data.createdBy?.userId !== userId) {
          setIsForbidden(true);
          setLoadError("Forbidden: you can only edit events that you created.");
          return;
        }
        setEvent(data);
        setLoadError(null);
        setIsForbidden(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 404) {
          setLoadError("Event not found.");
        } else {
          setLoadError(err?.message || "Failed to load event details.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId, userId]);

  async function handleUpdate(payload) {
    if (!event) return;

    const patchBody = {};
    if (payload.title !== event.title) patchBody.title = payload.title;
    if (payload.description !== event.description) patchBody.description = payload.description;
    if (payload.eventType !== event.eventType) patchBody.eventType = payload.eventType;
    if (payload.thumbnail !== event.thumbnail) patchBody.thumbnail = payload.thumbnail;
    if (payload.location !== event.location) patchBody.location = payload.location;

    const originalIso = event.eventDate ? new Date(event.eventDate).toISOString() : "";
    if (payload.eventDate !== originalIso) {
      patchBody.eventDate = payload.eventDate;
    }

    if (Object.keys(patchBody).length === 0) {
      toast.success("No changes needed — event is up to date.");
      router.push("/manage-events");
      return;
    }

    setIsSubmitting(true);
    setServerErrors(null);
    try {
      await updateEvent(eventId, patchBody);
      toast.success("Event updated successfully!");
      router.push("/manage-events");
    } catch (err) {
      if (err?.errors && typeof err.errors === "object") {
        setServerErrors(err.errors);
      }
      if (err?.status === 401) {
        toast.error("Your session expired. Please sign in again.");
        router.replace(`/login?callbackUrl=${encodeURIComponent(`/manage-events/${eventId}/edit`)}`);
      } else if (err?.status === 403) {
        setIsForbidden(true);
        setLoadError("Forbidden: you can only update events that you created.");
        toast.error("You are not authorized to edit this event.");
      } else if (err?.status === 404) {
        setLoadError("Event not found.");
        toast.error("This event no longer exists.");
      } else {
        toast.error(err?.message || "Failed to update event.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link
        href="/manage-events"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:underline dark:text-emerald-300"
      >
        <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Manage Events
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
          Edit Event
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Update the event details for your community initiative.
        </p>
      </div>

      {isLoading ? (
        <EventDetailSkeleton />
      ) : loadError ? (
        <ErrorState
          title={isForbidden ? "Access Denied" : "Unable to Load Event"}
          message={loadError}
          onRetry={isForbidden ? undefined : loadEvent}
        />
      ) : (
        <EventForm
          initialValues={event}
          submitLabel="Update Event"
          submittingLabel="Saving Changes..."
          isSubmitting={isSubmitting}
          serverErrors={serverErrors}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}

export function EditEventClient({ eventId }) {
  return (
    <ProtectedRoute>
      <EditEventContent eventId={eventId} />
    </ProtectedRoute>
  );
}
