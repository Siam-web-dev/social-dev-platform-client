"use client";

import { Button, Card } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuCalendar,
  LuCalendarPlus,
  LuMapPin,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import { EventThumbnail } from "@/components/EventThumbnail";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { EmptyState, ErrorState, TableRowsSkeleton } from "@/components/StateDisplays";
import { deleteEvent, getMyCreatedEvents } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { EVENT_TYPE_META, formatEventDate } from "@/lib/constants";

function ManageEventsContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const userId = session?.user?.id;

  const loadMyEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyCreatedEvents();
      setEvents(data);
    } catch (err) {
      if (err?.status === 401) {
        toast.error("Please sign in again to manage your events.");
        router.replace("/login?callbackUrl=/manage-events");
        return;
      }
      setError(err?.message || "Failed to load your created events.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getMyCreatedEvents()
      .then((data) => {
        if (!active) return;
        setEvents(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          toast.error("Please sign in again to manage your events.");
          router.replace("/login?callbackUrl=/manage-events");
          return;
        }
        setError(err?.message || "Failed to load your created events.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, router]);

  async function handleConfirmDelete() {
    if (!eventToDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteEvent(eventToDelete._id);
      toast.success("Event deleted successfully.");
      setEventToDelete(null);
      await loadMyEvents();
    } catch (err) {
      if (err?.status === 403) {
        toast.error("You do not have permission to delete this event.");
      } else if (err?.status === 404) {
        toast.error("This event no longer exists.");
        setEventToDelete(null);
        await loadMyEvents();
      } else {
        toast.error(err?.message || "Failed to delete event.");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Manage Events
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Review, edit, or remove community initiatives you have created.
          </p>
        </div>

        <Link
          href="/create-event"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--accent-cta)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-cta-hover)]"
        >
          <LuCalendarPlus className="h-4 w-4" aria-hidden="true" />
          Create Event
        </Link>
      </div>

      {isLoading ? (
        <TableRowsSkeleton rows={4} />
      ) : error ? (
        <ErrorState
          title="Could not load created events"
          message={error}
          onRetry={loadMyEvents}
        />
      ) : events.length === 0 ? (
        <EmptyState
          title="You haven't created any events yet"
          description="Start organizing a local cleanup, plantation drive, donation campaign, or workshop."
          actionLabel="Create Your First Event"
          actionHref="/create-event"
        />
      ) : (
        <>
          {/* Desktop table view */}
          <Card className="hidden overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0 shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <th className="px-6 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {events.map((event) => {
                    const categoryMeta =
                      EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.Other;
                    return (
                      <tr
                        key={event._id}
                        className="transition-colors hover:bg-[var(--surface-secondary)]/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <Link
                              href={`/events/${event._id}`}
                              className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)]"
                            >
                              <EventThumbnail src={event.thumbnail} alt={event.title} />
                            </Link>
                            <div className="min-w-0">
                              <Link
                                href={`/events/${event._id}`}
                                className="line-clamp-1 font-semibold text-[var(--text-main)] hover:text-[var(--brand-primary)] hover:underline"
                              >
                                {event.title}
                              </Link>
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-[var(--text-muted)]">
                                {event.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${categoryMeta.badgeClass}`}
                          >
                            {categoryMeta.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-[var(--text-main)]">
                          {formatEventDate(event.eventDate)}
                        </td>
                        <td className="px-4 py-4 text-[var(--text-muted)]">
                          <span className="line-clamp-1 max-w-[180px]">{event.location}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/manage-events/${event._id}/edit`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
                            >
                              <LuPencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>
                            <Button
                              size="sm"
                              variant="danger"
                              onPress={() => setEventToDelete(event)}
                              className="h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold"
                            >
                              <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile card view */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {events.map((event) => {
              const categoryMeta = EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.Other;
              return (
                <Card
                  key={event._id}
                  className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs"
                >
                  <div className="flex gap-3.5">
                    <Link
                      href={`/events/${event._id}`}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)]"
                    >
                      <EventThumbnail src={event.thumbnail} alt={event.title} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryMeta.badgeClass}`}
                      >
                        {categoryMeta.label}
                      </span>
                      <Link
                        href={`/events/${event._id}`}
                        className="mt-1 line-clamp-1 block text-base font-bold text-[var(--text-main)]"
                      >
                        {event.title}
                      </Link>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                        <LuCalendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {formatEventDate(event.eventDate)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                        <LuMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{event.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <Link
                      href={`/manage-events/${event._id}/edit`}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
                    >
                      <LuPencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                    <Button
                      size="sm"
                      variant="danger"
                      onPress={() => setEventToDelete(event)}
                      className="h-9 gap-1.5 rounded-lg text-xs font-semibold"
                    >
                      <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <ConfirmationDialog
        isOpen={Boolean(eventToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setEventToDelete(null);
          }
        }}
        title="Delete Event?"
        description={
          eventToDelete
            ? `This will permanently delete "${eventToDelete.title}" and remove all associated join records. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Event"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export function ManageEventsClient() {
  return (
    <ProtectedRoute>
      <ManageEventsContent />
    </ProtectedRoute>
  );
}
