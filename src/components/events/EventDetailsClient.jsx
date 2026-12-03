"use client";

import { Avatar, Button, Card, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuArrowLeft,
  LuCalendar,
  LuCircleCheck,
  LuClock,
  LuMapPin,
  LuUsers,
} from "react-icons/lu";
import {
  getEventById,
  getEventParticipantCount,
  getMyJoinedEvents,
  joinEvent,
} from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { EVENT_TYPE_META, formatEventDate, isPastEvent } from "@/lib/constants";
import { EventThumbnail } from "../EventThumbnail";
import { ErrorState, EventDetailSkeleton } from "../StateDisplays";

export function EventDetailsClient({ eventId }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [event, setEvent] = useState(null);
  const [participantCount, setParticipantCount] = useState(0);
  const [hasJoined, setHasJoined] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState(null);

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [eventData, count] = await Promise.all([
        getEventById(eventId),
        getEventParticipantCount(eventId),
      ]);
      setEvent(eventData);
      setParticipantCount(count);
    } catch (err) {
      setError(err?.message || "Failed to load event details.");
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    let active = true;
    Promise.all([getEventById(eventId), getEventParticipantCount(eventId)])
      .then(([eventData, count]) => {
        if (!active) return;
        setEvent(eventData);
        setParticipantCount(count);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load event details.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  const currentUserId = session?.user?.id;

  useEffect(() => {
    let active = true;
    if (!currentUserId) {
      return () => {
        active = false;
      };
    }

    getMyJoinedEvents()
      .then((joinedList) => {
        if (!active) return;
        const already = joinedList.some(
          (item) =>
            String(item.eventId) === String(eventId) ||
            String(item.event?._id) === String(eventId)
        );
        setHasJoined(already);
      })
      .catch(() => {
        // Silent fallback: POST /api/joins/:eventId still enforces duplicate prevention
      });

    return () => {
      active = false;
    };
  }, [currentUserId, eventId]);

  async function handleJoinEvent() {
    if (!session?.user) {
      toast("Please sign in to join this event.");
      router.push(`/login?callbackUrl=${encodeURIComponent(`/events/${eventId}`)}`);
      return;
    }

    if (!event || isPastEvent(event.eventDate)) {
      toast.error("You cannot join an event that has already passed.");
      return;
    }

    if (isJoining || hasJoined) return;

    setIsJoining(true);
    try {
      await joinEvent(eventId);
      setHasJoined(true);
      toast.success("Successfully joined the event!");
      const refreshedCount = await getEventParticipantCount(eventId);
      setParticipantCount(refreshedCount);
    } catch (err) {
      if (err?.status === 409) {
        setHasJoined(true);
        toast.error(err.message || "You have already joined this event.");
      } else if (err?.status === 401) {
        toast.error("Please sign in again to join this event.");
        router.push(`/login?callbackUrl=${encodeURIComponent(`/events/${eventId}`)}`);
      } else {
        toast.error(err?.message || "Could not join event. Please try again.");
      }
    } finally {
      setIsJoining(false);
    }
  }

  if (isLoading) {
    return <EventDetailSkeleton />;
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:underline dark:text-emerald-300"
        >
          <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Upcoming Events
        </Link>
        <ErrorState
          title="Event unavailable"
          message={error || "The event you are looking for could not be found."}
          onRetry={loadDetails}
        />
      </div>
    );
  }

  const categoryMeta = EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.Other;
  const past = isPastEvent(event.eventDate);
  const organizerName = event.createdBy?.name || "Community Organizer";
  const organizerEmail = event.createdBy?.email || null;
  const organizerInitials = organizerName.slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:underline dark:text-emerald-300"
      >
        <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Upcoming Events
      </Link>

      <Card className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0 shadow-xs">
        <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-secondary)]">
          <EventThumbnail src={event.thumbnail} alt={event.title} />
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.label}
            </span>

            {past ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                <LuClock className="h-3.5 w-3.5" aria-hidden="true" />
                Past Event
              </span>
            ) : null}
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-3xl">
              {event.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <LuCalendar
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Date &amp; Time</p>
                <p className="text-sm font-semibold text-[var(--text-main)]">
                  {formatEventDate(event.eventDate, { includeTime: true })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <LuMapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Location</p>
                <p className="text-sm font-semibold text-[var(--text-main)]">{event.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <LuUsers
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Participants</p>
                <p className="text-sm font-semibold text-[var(--text-main)]">
                  {participantCount} {participantCount === 1 ? "volunteer" : "volunteers"} joined
                </p>
              </div>
            </div>
          </div>

          {/* Organizer info */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 bg-[var(--brand-primary)] text-white">
                <Avatar.Fallback className="bg-[var(--brand-primary)] text-xs font-bold text-white">
                  {organizerInitials}
                </Avatar.Fallback>
              </Avatar>
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Organizer Info</p>
                <p className="text-sm font-semibold text-[var(--text-main)]">{organizerName}</p>
                {organizerEmail ? (
                  <p className="text-xs text-[var(--text-muted)]">{organizerEmail}</p>
                ) : null}
              </div>
            </div>

            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.label}
            </span>
          </div>

          {/* Join Action */}
          <div className="pt-1">
            {past ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm font-medium text-[var(--text-muted)]">
                Registration is closed because this event has already passed.
              </div>
            ) : hasJoined ? (
              <Button
                fullWidth
                size="lg"
                isDisabled
                className="h-12 gap-2 rounded-lg bg-[var(--brand-primary)]/15 font-semibold text-[var(--brand-primary)] opacity-100 dark:text-emerald-300"
              >
                <LuCircleCheck className="h-5 w-5" aria-hidden="true" />
                Already Joined This Event
              </Button>
            ) : (
              <Button
                fullWidth
                size="lg"
                isDisabled={isJoining}
                onPress={handleJoinEvent}
                className="h-12 rounded-lg bg-[var(--accent-cta)] text-base font-semibold text-white hover:bg-[var(--accent-cta-hover)]"
              >
                {isJoining ? <Spinner color="current" size="sm" /> : null}
                {isJoining ? "Joining Event..." : "Join Event"}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
