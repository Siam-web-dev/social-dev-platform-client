"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { EventForm } from "@/components/EventForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { createEvent } from "@/lib/api";

export function CreateEventClient() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  async function handleCreate(payload) {
    setIsSubmitting(true);
    setServerErrors(null);
    try {
      const created = await createEvent(payload);
      toast.success("Event created successfully!");
      if (created?._id) {
        router.push(`/events/${created._id}`);
      } else {
        router.push("/manage-events");
      }
    } catch (err) {
      if (err?.errors && typeof err.errors === "object") {
        setServerErrors(err.errors);
      }
      if (err?.status === 401) {
        toast.error("Your session expired. Please sign in again.");
        router.push("/login?callbackUrl=/create-event");
      } else {
        toast.error(err?.message || "Failed to create event. Please check your inputs.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Create Event
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Publish a social development initiative and invite community volunteers to join.
          </p>
        </div>

        <EventForm
          submitLabel="Create Event"
          submittingLabel="Creating Event..."
          isSubmitting={isSubmitting}
          serverErrors={serverErrors}
          onSubmit={handleCreate}
        />
      </div>
    </ProtectedRoute>
  );
}
