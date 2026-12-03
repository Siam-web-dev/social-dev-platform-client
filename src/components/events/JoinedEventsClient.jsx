"use client";

import { Card } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuCalendar,
  LuCalendarCheck2,
  LuClock,
  LuExternalLink,
  LuMapPin,
} from "react-icons/lu";
import { EventThumbnail } from "@/components/EventThumbnail";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { EmptyState, ErrorState, TableRowsSkeleton } from "@/components/StateDisplays";
import { getMyJoinedEvents } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { EVENT_TYPE_META, formatEventDate, isPastEvent } from "@/lib/constants";

function JoinedEventsContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = session?.user?.id;

  const loadJoinedEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyJoinedEvents();
      setJoinedEvents(data);
    } catch (err) {
      if (err?.status === 401) {
        toast.error("Please sign in again to view your joined events.");
        router.replace("/login?callbackUrl=/joined-events");
        return;
      }
      setError(err?.message || "Failed to load your joined events.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getMyJoinedEvents()
      .then((data) => {
        if (!active) return;
        setJoinedEvents(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          toast.error("Please sign in again to view your joined events.");
          router.replace("/login?callbackUrl=/joined-events");
          return;
        }
        setError(err?.message || "Failed to load your joined events.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Joined Events
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Track upcoming and past community initiatives you have registered to attend.
          </p>
        </div>

        <Link
          href="/events"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 text-sm font-semibold text-[var(--text-main)] transition-colors hover:bg-[var(--surface-secondary)]"
        >
          Explore More Events
        </Link>
      </div>

      {isLoading ? (
        <TableRowsSkeleton rows={4} />
      ) : error ? (
        <ErrorState
          title="Could not load joined events"
          message={error}
          onRetry={loadJoinedEvents}
        />
      ) : joinedEvents.length === 0 ? (
        <EmptyState
          title="You haven't joined any events yet"
          description="Discover upcoming neighborhood cleanups, plantations, and volunteer drives near you."
          actionLabel="Explore Events"
          actionHref="/events"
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
                    <th className="px-4 py-3.5">Event Date</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Joined On</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {joinedEvents.map((item) => {
                    const event = item.event;
                    if (!event) return null;
                    const categoryMeta =
                      EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.Other;
                    const past = isPastEvent(event.eventDate);

                    return (
                      <tr
                        key={item._id}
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
                              <div className="mt-1 flex items-center gap-1.5 text-xs">
                                {past ? (
                                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                                    <LuClock className="h-3 w-3" aria-hidden="true" />
                                    Completed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-medium text-[var(--brand-primary)] dark:text-emerald-300">
                                    <LuCalendarCheck2 className="h-3 w-3" aria-hidden="true" />
                                    Upcoming
                                  </span>
                                )}
                              </div>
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
                        <td className="px-4 py-4 whitespace-nowrap text-[var(--text-muted)]">
                          {item.joinedAt ? formatEventDate(item.joinedAt) : "—"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/events/${event._id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-cta)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-cta-hover)]"
                          >
                            View Details
                            <LuExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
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
            {joinedEvents.map((item) => {
              const event = item.event;
              if (!event) return null;
              const categoryMeta = EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.Other;
              const past = isPastEvent(event.eventDate);

              return (
                <Card
                  key={item._id}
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
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryMeta.badgeClass}`}
                        >
                          {categoryMeta.label}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--text-muted)]">
                          {past ? "Past" : "Upcoming"}
                        </span>
                      </div>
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
                      {item.joinedAt ? (
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          Joined on {formatEventDate(item.joinedAt)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <Link
                    href={`/events/${event._id}`}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-cta)] text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-cta-hover)]"
                  >
                    View Details
                  </Link>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function JoinedEventsClient() {
  return (
    <ProtectedRoute>
      <JoinedEventsContent />
    </ProtectedRoute>
  );
}
